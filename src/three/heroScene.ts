// Hero scene on the pink field: the gift box assembles itself from a flat net on load
// (walls fold up, lid drops on), then breathes, follows the pointer a little,
// and lifts its lid as the hero scrolls away.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createGiftBox } from "./giftBox";

export type HeroScene = {
  setName: (name: string) => void;
  setScroll: (t: number) => void;
  bump: () => void;
  bowScreen: () => { x: number; y: number } | null;
  /** Screen rect of the closed box, for dropping ornaments on it. */
  boxRect: () => { left: number; top: number; right: number; bottom: number };
  /** Screen point just above the open box: where ornaments fly in. */
  mouthScreen: () => { x: number; y: number };
  /** Lid lifts, takes something in, drops back with a little bounce. */
  gulp: () => void;
  dispose: () => void;
};

const BUILD_SECONDS = 2.4;

export function createHeroScene(canvas: HTMLCanvasElement, opts: { font: string; reduce: boolean; onReady: () => void; onBuilt: () => void }): HeroScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 760 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0.7, 0);

  // studio light: warm key from the right (photo rule), blue + lavender rims to cut the box out of the black
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-4, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  key.shadow.radius = 8;
  key.shadow.bias = -0.0006;
  const rimBlue = new THREE.DirectionalLight(0xf3e2e2, 0.9);
  rimBlue.position.set(5, 2.5, -3);
  const rimLav = new THREE.DirectionalLight(0xe8c3c9, 0.8);
  rimLav.position.set(-5, 1.5, -4);
  scene.add(key, rimBlue, rimLav, new THREE.AmbientLight(0xffffff, 0.45));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.2, color: 0x302332 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const box = createGiftBox();
  const pivot = new THREE.Group();
  pivot.add(box.group);
  scene.add(pivot);

  let baseYaw = -0.42;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const narrow = aspect < 0.9;
    // desktop: box sits low and centred, overlapping the bottom of the headline
    target.set(0, narrow ? 0.9 : 1.3, 0);
    camera.position.set(narrow ? 1.6 : 1.9, narrow ? 5.6 : 4.1, narrow ? 15.5 : 8.3);
    camera.lookAt(target);
    baseYaw = narrow ? -0.18 : -0.42;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let pointerX = 0, pointerY = 0;
  const onMove = (e: PointerEvent) => {
    pointerX = e.clientX / window.innerWidth - 0.5;
    pointerY = e.clientY / window.innerHeight - 0.5;
  };
  if (!opts.reduce) window.addEventListener("pointermove", onMove, { passive: true });

  let scrollT = 0, bumpT = 0, gulpT = 0, built = false;
  const GULP = 1.1;
  let start = 0;
  const clock = new THREE.Clock();
  let raf = 0, visible = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !opts.reduce) loop();
  });
  io.observe(canvas);

  let yaw = baseYaw - 0.9, pitch = 0;

  function frame() {
    const t = start ? (performance.now() - start) / 1000 : 0;
    const dt = Math.min(clock.getDelta(), 0.05);
    const b = opts.reduce ? 1 : Math.min(t / BUILD_SECONDS, 1);
    box.setBuild(b);
    let lift = 0;
    if (gulpT > 0) {
      gulpT = Math.max(0, gulpT - dt);
      const u = 1 - gulpT / GULP; // 0..1
      lift = u < 0.3 ? Math.sin((u / 0.3) * Math.PI / 2) * 0.55 : u < 0.6 ? 0.55 : 0.55 * (1 - (u - 0.6) / 0.4) ** 2;
      if (gulpT === 0) bumpT = 1;
    }
    box.setOpen(Math.max(scrollT * 0.8, lift));
    if (b >= 1 && !built) {
      built = true;
      opts.onBuilt();
    }

    // the box turns in while it builds, then follows the pointer and breathes
    const targetYaw = baseYaw + (built ? pointerX * 0.55 : 0);
    yaw += (targetYaw - yaw) * Math.min(dt * (built ? 3 : 1.6), 1);
    pitch += (pointerY * 0.1 - pitch) * Math.min(dt * 3, 1);
    pivot.rotation.y = opts.reduce ? baseYaw : yaw + (built ? Math.sin(t * 0.6) * 0.04 : 0);
    pivot.rotation.x = opts.reduce ? 0 : pitch;
    // the light slides the other way, so the sheen moves across the box (Marevo's reflection)
    if (!opts.reduce) {
      key.position.x += (-4 - pointerX * 9 - key.position.x) * Math.min(dt * 3, 1);
      key.position.y += (6 + pointerY * 3 - key.position.y) * Math.min(dt * 3, 1);
    }
    pivot.position.y = opts.reduce || !built ? 0 : Math.sin(t * 1.3) * 0.03 + 0.03;

    if (bumpT > 0) {
      bumpT = Math.max(0, bumpT - dt * 3);
      const s = 1 + Math.sin(bumpT * Math.PI) * 0.05;
      pivot.scale.set(s, 2 - s, s);
    }
    renderer.render(scene, camera);
  }

  function loop() {
    cancelAnimationFrame(raf);
    const tick = () => {
      if (!visible) return;
      frame();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  const v = new THREE.Vector3();
  let ready = false;
  return {
    setName(name) {
      box.setName(name, opts.font);
      if (!ready) {
        ready = true;
        // start building once the loader is gone
        const go = () => {
          if (!start) start = performance.now();
        };
        if ((window as unknown as { __adidaReady?: boolean }).__adidaReady) go();
        else window.addEventListener("adida:ready", go, { once: true });
        setTimeout(go, 2500);
        frame();
        opts.onReady();
        if (opts.reduce) opts.onBuilt();
        else loop();
      } else if (opts.reduce) frame();
    },
    setScroll(t) {
      scrollT = t;
      if (opts.reduce) frame();
    },
    bump() {
      if (!opts.reduce) bumpT = 1;
    },
    boxRect() {
      const r = canvas.getBoundingClientRect();
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (const x of [-1.15, 1.15]) for (const y of [0, 1.8]) for (const z of [-0.95, 0.95]) {
        v.set(x, y, z);
        box.group.localToWorld(v);
        v.project(camera);
        const sx = r.left + ((v.x + 1) / 2) * r.width, sy = r.top + ((1 - v.y) / 2) * r.height;
        left = Math.min(left, sx); right = Math.max(right, sx); top = Math.min(top, sy); bottom = Math.max(bottom, sy);
      }
      return { left, top, right, bottom };
    },
    mouthScreen() {
      const r = canvas.getBoundingClientRect();
      v.set(0, 1.5, 0);
      box.group.localToWorld(v);
      v.project(camera);
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
    gulp() {
      if (opts.reduce) {
        bumpT = 0;
        return;
      }
      gulpT = GULP;
    },
    bowScreen() {
      box.bowAnchor.getWorldPosition(v);
      v.project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
      pmrem.dispose();
    },
  };
}
