// Glass can cup with bamboo lid, glass straw, iced latte and a printed vinyl wrap.
import * as THREE from "three";
import { glass, woodTexture, liveTexture } from "../materials.js";
import { drawPattern, drawName } from "../textures/patterns.js";

const R = 0.5;
const WRAP_H = 1.05;

export function createCup({ drink = true, tex = 1 } = {}) {
  const group = new THREE.Group();

  // Can-shaped glass body (lathe profile).
  const profile = [
    [0, 0], [0.4, 0], [0.47, 0.03], [R, 0.12], [R, 1.3], [0.48, 1.4], [0.455, 1.47], [0.455, 1.52],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), glass());
  body.renderOrder = 3;
  group.add(body);

  // Iced latte inside.
  if (drink) {
    const latte = new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.035, R - 0.06, 0.78, 48),
      new THREE.MeshPhysicalMaterial({ color: 0xc39062, roughness: 0.35, transparent: true, opacity: 0.88, clearcoat: 0.6 }),
    );
    latte.position.y = 0.43;
    latte.renderOrder = 1;
    const foam = new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.035, R - 0.035, 0.05, 48),
      new THREE.MeshStandardMaterial({ color: 0xf1e2cc, roughness: 0.8 }),
    );
    foam.position.y = 0.84;
    group.add(latte, foam);
  }

  // Printed wrap: open cylinder just outside the glass, texture is redrawn on change.
  const print = liveTexture(Math.round(1024 * tex), Math.round(344 * tex));
  const wrap = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.004, R + 0.004, WRAP_H, 96, 1, true, Math.PI, Math.PI * 2),
    new THREE.MeshStandardMaterial({
      map: print.texture,
      transparent: true,
      alphaTest: 0.4,
      roughness: 0.38,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
  );
  wrap.position.y = 0.72;
  wrap.renderOrder = 2;
  group.add(wrap);

  // Bamboo lid.
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.6 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.1, 64), wood);
  lid.position.y = 1.56;
  const lidPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 48), wood);
  lidPlug.position.y = 1.48;
  lid.castShadow = true;
  group.add(lid, lidPlug);

  // Glass straw.
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 16, 1, true), glass());
  straw.material.opacity = 0.45;
  straw.position.set(0.06, 1.45, 0.02);
  straw.rotation.z = -0.12;
  group.add(straw);

  body.castShadow = true;

  /** Redraws the vinyl print for a design. */
  function setDesign({ pattern, colorHex, patternHex, text }) {
    const { ctx, canvas, texture } = print;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPattern(ctx, pattern, patternHex || colorHex, canvas.width, canvas.height, { density: 9, scale: 0.95 });
    drawName(ctx, text, colorHex, canvas.width / 2, canvas.height / 2, 110 * tex, { knock: pattern !== "none", maxWidth: canvas.width * 0.3 });
    texture.needsUpdate = true;
  }

  return { group, setDesign, height: 1.6 };
}
