// Studio: an open gift box; chosen items drop into place and share one design.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createStage } from "./stage.js";
import { createCup } from "./models/cup.js";
import { createOnesie, createTote, createMask } from "./models/fabric.js";
import { createCandle, createClip, createGiftBox } from "./models/extras.js";
import { tween, stepTweens, ease } from "./tween.js";
import { motionAllowed } from "../lib/motion.js";

/** Where each item sits around/in the box. */
const SLOTS = {
  cup: { make: () => createCup(), pos: [-0.55, 0.04, 0.0], rot: [0, 0.3, 0], scale: 0.74 },
  onesie: { make: createOnesie, pos: [0.42, 0.78, -0.25], rot: [-0.14, -0.12, 0.04], scale: 0.74 },
  clip: { make: createClip, pos: [0.55, 0.02, 1.15], rot: [0, 0.25, 0], scale: 0.75 },
  tote: { make: createTote, pos: [1.75, 0.74, -0.55], rot: [0, -0.5, 0], scale: 0.85 },
  mask: { make: createMask, pos: [-0.95, 0.09, 1.1], rot: [-1.2, 0, 0.3], scale: 0.62 },
  candle: { make: createCandle, pos: [-1.75, 0, -0.5], rot: [0, 0.5, 0], scale: 0.62 },
};

export function createStudioScene(canvas) {
  const stage = createStage(canvas, { fov: 34, position: [0.5, 3.0, 6.7], target: [0, 0.5, 0.15], keepBuffer: true });
  const { scene, camera, renderer } = stage;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.5, 64), new THREE.ShadowMaterial({ opacity: 0.32 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const box = createGiftBox();
  scene.add(box.group);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(stage.lookAt);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 10;
  controls.minPolarAngle = 0.6;
  controls.maxPolarAngle = 1.35;
  controls.autoRotate = motionAllowed();
  controls.autoRotateSpeed = 0.6;
  controls.addEventListener("start", () => (controls.autoRotate = false));
  // Direct render (not renderOnce) so controls.update() inside the frame callbacks can't recurse.
  controls.addEventListener("change", () => !stage.isAnimating() && renderer.render(scene, camera));

  const live = new Map();
  let design = null;

  stage.onFrame((dt, t) => {
    stepTweens(dt);
    controls.update();
    live.forEach((item) => item.animate?.(t));
  });

  /** Adds or removes an item with a drop / shrink animation. */
  function setItem(id, on) {
    const slot = SLOTS[id];
    if (on && !live.has(id)) {
      const item = slot.make();
      item.group.position.set(slot.pos[0], slot.pos[1] + 2.5, slot.pos[2]);
      item.group.rotation.set(...slot.rot);
      item.group.scale.setScalar(slot.scale);
      if (design) item.setDesign(design);
      scene.add(item.group);
      live.set(id, item);
      tween(0.8, (p) => (item.group.position.y = slot.pos[1] + 2.5 * (1 - p)), {
        easing: ease.outBack,
        done: () => stage.renderOnce(),
      });
    } else if (!on && live.has(id)) {
      const item = live.get(id);
      live.delete(id);
      tween(0.35, (p) => item.group.scale.setScalar(slot.scale * (1 - p)), {
        done: () => {
          scene.remove(item.group);
          stage.renderOnce();
        },
      });
    }
    if (!stage.isAnimating()) stage.renderOnce();
  }

  /** Applies one design (pattern, color, text, box color) to everything. */
  function setDesign(next) {
    design = next;
    box.setDesign(next);
    live.forEach((item) => item.setDesign(next));
    stage.renderOnce();
  }

  /** PNG of the current view, for saving or sending. */
  function snapshot() {
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL("image/png");
  }

  return { setItem, setDesign, snapshot };
}
