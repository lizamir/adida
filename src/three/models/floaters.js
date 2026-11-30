// Little 3D "add-ons" that float around the showcase cup, like ingredients
// around a coffee: daisies, hearts, leopard spots, mini pots, gold stars.
import * as THREE from "three";

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35);
  s.bezierCurveTo(-0.9, 0.2, -0.45, 0.95, 0, 0.45);
  s.bezierCurveTo(0.45, 0.95, 0.9, 0.2, 0, -0.35);
  return s;
}

function flowerShape() {
  const s = new THREE.Shape();
  const petals = 5;
  for (let i = 0; i <= petals * 20; i++) {
    const a = (i / (petals * 20)) * Math.PI * 2;
    const r = 0.45 + 0.28 * Math.abs(Math.cos((a * petals) / 2));
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.14, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return s;
}

function starShape() {
  // slim 4-point sparkle, like the logo mark
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 0.12 : 0.62;
    const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

function spotShape() {
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.55, 0.3, Math.PI * 1.55, false);
  s.absarc(0, 0, 0.3, Math.PI * 1.55, 0.3, true);
  return s;
}

const extrude = (shape, depth = 0.18) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 18 });

const GEOS = {
  daisies: () => extrude(flowerShape()),
  hearts: () => extrude(heartShape(), 0.22),
  leopard: () => extrude(spotShape(), 0.14),
  stars: () => new THREE.ExtrudeGeometry(starShape(), { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }),
  plants: () => new THREE.LatheGeometry([[0, 0], [0.32, 0], [0.42, 0.55], [0.48, 0.58], [0.48, 0.66], [0, 0.66]].map(([x, y]) => new THREE.Vector2(x, y)), 32),
};

const MATS = {
  daisies: () => new THREE.MeshPhysicalMaterial({ color: 0x1f6b52, roughness: 0.3, clearcoat: 0.6 }),
  hearts: () => new THREE.MeshPhysicalMaterial({ color: 0xff5fa2, roughness: 0.25, clearcoat: 1 }),
  leopard: () => new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.4 }),
  stars: () => new THREE.MeshStandardMaterial({ color: 0xe2b04f, metalness: 1, roughness: 0.22 }),
  plants: () => new THREE.MeshStandardMaterial({ color: 0xd9734a, roughness: 0.6 }),
};

function decoratePot(mesh) {
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f9a5f, roughness: 0.5 });
  [-0.6, 0, 0.6].forEach((a) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), leafMat);
    leaf.scale.set(0.55, 1.6, 0.3);
    leaf.position.set(Math.sin(a) * 0.22, 0.95, 0);
    leaf.rotation.z = -a;
    mesh.add(leaf);
  });
}

/** Ring of floating add-ons. `show(type)` swaps them with a fly-in. */
export function createFloaters(count = 8) {
  const group = new THREE.Group();
  const slots = Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2);
    return {
      base: new THREE.Vector3(side * (1.7 + (row % 2) * 0.55), 0.1 + row * 0.62, -0.4 + (row % 2) * 0.7),
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.9,
      scale: 0.24 + Math.random() * 0.12,
    };
  });
  let items = [];
  let appear = 1;

  function show(type) {
    items.forEach((m) => group.remove(m));
    items = [];
    appear = 0;
    if (!GEOS[type]) return;
    const geo = GEOS[type]();
    geo.center();
    const mat = MATS[type]();
    slots.forEach((slot) => {
      const m = new THREE.Mesh(geo, mat);
      if (type === "plants") decoratePot(m);
      m.userData = slot;
      m.castShadow = true;
      items.push(m);
      group.add(m);
    });
  }

  /** Bob, spin, ease in from further out, and lean away from the pointer. */
  function animate(dt, t, pointer = { x: 0, y: 0 }) {
    appear = Math.min(appear + dt * 1.5, 1);
    const k = 1 - Math.pow(1 - appear, 3);
    items.forEach((m) => {
      const s = m.userData;
      const out = 1 + (1 - k) * 1.1;
      m.position.set(
        s.base.x * out + pointer.x * 0.25 * Math.sign(s.base.x),
        s.base.y + Math.sin(t * 1.1 + s.phase) * 0.1 + (1 - k) * 0.8 - pointer.y * 0.15,
        s.base.z,
      );
      m.rotation.set(Math.sin(t * 0.6 + s.phase) * 0.4, t * s.spin + s.phase, Math.cos(t * 0.5 + s.phase) * 0.25);
      m.scale.setScalar(s.scale * k);
    });
  }

  return { group, show, animate };
}
