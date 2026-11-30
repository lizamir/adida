// Cup bar showcase (Kuro-style): one glass cup on a pedestal; each step "adds" a
// design (spin + swap) with floating add-ons. The background color lives in CSS.
import * as THREE from "three";
import { createStage } from "./stage.js";
import { createCup } from "./models/cup.js";
import { createFloaters } from "./models/floaters.js";
import { tween, stepTweens, ease } from "./tween.js";

export function createCupScene(canvas) {
  const stage = createStage(canvas, { fov: 30, position: [0, 1.5, 7.8], target: [0, 0.6, 0], neutral: true });
  const { scene, camera, lookAt, key, rim } = stage;
  key.intensity = 2;
  rim.intensity = 0.8;
  rim.color.set(0xffffff);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd9cc, 0.9));

  // Pedestal: soft cream drum with a dark rim, like a product plinth.
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.38, 0.5, 80),
    new THREE.MeshPhysicalMaterial({ color: 0xfff4ec, roughness: 0.5, clearcoat: 0.4 }),
  );
  drum.position.y = -0.25;
  drum.receiveShadow = true;
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.03, 12, 120), new THREE.MeshStandardMaterial({ color: 0x17110f, roughness: 0.4 }));
  rimRing.rotation.x = Math.PI / 2;
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.29, 64), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  shadow.receiveShadow = true;
  scene.add(drum, rimRing, shadow);

  const cup = createCup();
  cup.group.scale.setScalar(1.18);
  scene.add(cup.group);

  const floaters = createFloaters(8);
  scene.add(floaters.group);

  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  });

  let baseRot = 0;
  let spin = 0;
  // 360° turntable: extra rotation from the visitor's finger, with momentum
  let turn = 0;
  let turnV = 0;
  let holding = false;
  stage.onFrame((dt, t) => {
    stepTweens(dt);
    baseRot += holding ? 0 : dt * 0.4;
    if (!holding) {
      turn += turnV;
      turnV *= 0.94;
    }
    cup.group.rotation.y = baseRot + spin + turn;
    cup.group.position.y = Math.sin(t * 1.3) * 0.04;
    floaters.animate(dt, t, pointer);
    // tall phone screens: step back so the cup and pedestal fit the frame
    camera.position.z = camera.aspect < 0.8 ? 10.5 : 7.8;
    camera.position.x += (pointer.x * 0.9 - camera.position.x) * 0.05;
    camera.position.y += (1.5 - pointer.y * 0.5 - camera.position.y) * 0.05;
    camera.lookAt(lookAt);
  });

  let current = null;
  /** Spins the cup once and swaps the print halfway through. */
  function setStep(step) {
    if (current === step.id) return;
    const first = current === null;
    current = step.id;
    if (first) {
      cup.setDesign(step.design);
      floaters.show(step.floater);
      stage.renderOnce();
      return;
    }
    let swapped = false;
    const from = spin;
    tween(
      0.9,
      (p) => {
        spin = from + p * Math.PI * 2;
        if (!swapped && p > 0.45) {
          swapped = true;
          cup.setDesign(step.design);
          floaters.show(step.floater);
        }
      },
      { easing: ease.inOutCubic, done: () => stage.renderOnce() },
    );
    if (!stage.isAnimating()) stage.renderOnce();
  }

  return {
    setStep,
    /** Finger down on the cup. */
    grab() {
      holding = true;
      turnV = 0;
    },
    /** Finger moved by dx pixels since the last call. */
    drag(dx) {
      turn += dx * 0.012;
      turnV = dx * 0.012;
      if (!stage.isAnimating()) stage.renderOnce();
    },
    /** Finger up: keep spinning a little. */
    release() {
      holding = false;
    },
  };
}
