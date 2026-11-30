// Shared Three.js setup: renderer, camera, studio lighting and a render loop
// that pauses when the canvas is offscreen or motion is turned off.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motionAllowed, onMotionChange } from "../lib/motion.js";

export function createStage(canvas, { fov = 32, position = [0, 1.2, 6], target = [0, 0.8, 0], keepBuffer = false, neutral = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: keepBuffer,
  });
  // phones: cap the pixel ratio so three scenes stay smooth
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 760 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Neutral keeps flat wall colors true to the palette; ACES gives a softer product look.
  renderer.toneMapping = neutral ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = neutral ? 1 : 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(...position);
  const lookAt = new THREE.Vector3(...target);
  camera.lookAt(lookAt);

  // Warm key light with soft shadow + cool rim, like a product photo set.
  const key = new THREE.DirectionalLight(0xffe2b8, 2.2);
  key.position.set(-3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight(0xffb070, 1.4);
  rim.position.set(4, 3, -4);
  scene.add(key, rim, new THREE.AmbientLight(0xfff1e0, 0.35));

  const callbacks = new Set();
  const clock = new THREE.Clock();
  let running = false;
  let visible = false;
  let raf = 0;

  /** Keeps the drawing buffer matched to the element size. */
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    callbacks.forEach((cb) => cb(dt, t));
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }

  /** Runs the loop only while visible and motion is allowed; otherwise renders single frames. */
  function sync() {
    const should = visible && motionAllowed();
    if (should && !running) {
      running = true;
      clock.getDelta();
      raf = requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
    if (visible) renderOnce();
  }).observe(canvas);
  onMotionChange(sync);

  /** Draws one frame (used when the loop is paused, e.g. reduced motion). */
  function renderOnce() {
    callbacks.forEach((cb) => cb(0, clock.elapsedTime));
    renderer.render(scene, camera);
  }

  return {
    THREE,
    key,
    rim,
    scene,
    camera,
    renderer,
    lookAt,
    onFrame: (cb) => callbacks.add(cb),
    renderOnce,
    isAnimating: () => running,
  };
}
