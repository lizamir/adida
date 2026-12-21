// A trendy rigid gift box: soft rounded lavender card, a deep "shoulder" lid,
// tone-on-tone satin ribbon around the lid only, an oversized off-centre bow
// with long tails draping over the edge, and the visitor's name debossed on the
// front. It assembles itself: walls fold up from a flat net, then the lid lands.
// Palette rule (Liz, 17.12): pink, lavender, blue + deep plum for text.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const LAVENDER = "#f3ebe2"; // cream card (round 8)
const SATIN = "#a5717e"; // smoky rose fabric ribbon; darker than the CSS rose because the key light lifts it
const INSIDE = "#e9c9cd"; // blush lining, the surprise when it opens

export type GiftBox = {
  group: THREE.Group;
  bowAnchor: THREE.Object3D;
  setName: (name: string, font: string) => void;
  /** 0 = flat net on the floor, 1 = assembled and closed */
  setBuild: (t: number) => void;
  /** 0 = closed, 1 = lid lifted off */
  setOpen: (t: number) => void;
};

function canvasTexture(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, ctx, texture };
}

/** Flat ribbon strip that follows a path; `side` sets which way its width lies. */
function strip(points: THREE.Vector3[], side: (i: number, n: number) => THREE.Vector3, width: number) {
  const n = points.length;
  const pos = new Float32Array(n * 2 * 3);
  const uv = new Float32Array(n * 2 * 2);
  for (let i = 0; i < n; i++) {
    const s = side(i, n).clone().normalize().multiplyScalar(width / 2);
    const a = points[i].clone().add(s), b = points[i].clone().sub(s);
    pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    uv.set([0, i / (n - 1), 1, i / (n - 1)], i * 4);
  }
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const k = i * 2;
    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const easeOutBack = (t: number) => {
  const c1 = 1.4, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

export function createGiftBox(): GiftBox {
  const group = new THREE.Group();
  const W = 2.1, D = 1.7, H = 1.3, T = 0.05, LID_H = 0.5, OVER = 0.05;
  const LID_DROP = 0.32; // how far the lid's walls come down over the body

  const card = new THREE.MeshPhysicalMaterial({ color: LAVENDER, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.6 });
  const lining = new THREE.MeshStandardMaterial({ color: INSIDE, roughness: 0.85 });
  const satin = new THREE.MeshPhysicalMaterial({
    color: SATIN,
    roughness: 0.78, // soft linen-like fabric, not shiny satin (Liz, 17.12)
    sheen: 0.25,
    sheenRoughness: 0.8,
    sheenColor: new THREE.Color("#e6cfd3"),
    side: THREE.DoubleSide,
  });

  // floor
  const floor = new THREE.Mesh(new RoundedBoxGeometry(W, T, D, 2, 0.02), [card, card, lining, card, card, card]);
  floor.position.y = T / 2;
  floor.castShadow = floor.receiveShadow = true;
  group.add(floor);

  // walls hinge on the floor edges and lie flat like an unfolded net
  type Wall = { pivot: THREE.Group; axis: "x" | "z"; flat: number; delay: number };
  const walls: Wall[] = [];
  function wall(geo: THREE.BufferGeometry, mats: THREE.Material[], pos: [number, number, number], axis: "x" | "z", flat: number, delay: number) {
    const pivot = new THREE.Group();
    pivot.position.set(...pos);
    const m = new THREE.Mesh(geo, mats);
    m.position.y = H / 2;
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
    group.add(pivot);
    walls.push({ pivot, axis, flat, delay });
    return m;
  }
  const r = 0.022;
  const frontWall = wall(new RoundedBoxGeometry(W, H, T, 2, r), [card, card, card, card, card, lining], [0, 0, D / 2 - T / 2], "x", Math.PI / 2, 0);
  wall(new RoundedBoxGeometry(W, H, T, 2, r), [card, card, card, card, lining, card], [0, 0, -D / 2 + T / 2], "x", -Math.PI / 2, 0.08);
  wall(new RoundedBoxGeometry(T, H, D - T * 2, 2, r), [card, lining, card, card, card, card], [W / 2 - T / 2, 0, 0], "z", -Math.PI / 2, 0.16);
  wall(new RoundedBoxGeometry(T, H, D - T * 2, 2, r), [lining, card, card, card, card, card], [-W / 2 + T / 2, 0, 0], "z", Math.PI / 2, 0.24);

  // lid: deep shoulder lid that sits over the top of the body
  const lid = new THREE.Group();
  group.add(lid);
  const LW = W + OVER * 2, LD = D + OVER * 2;
  const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(LW, LID_H, LD, 4, 0.045), [card, card, card, lining, card, card]);
  lidMesh.position.y = LID_H / 2 - LID_DROP;
  lidMesh.castShadow = true;
  lid.add(lidMesh);
  const lidTop = LID_H - LID_DROP;

  // the name, debossed on the lid top like a brand stamp (reference Liz sent, 17.12)
  const print = canvasTexture(1024, 560);
  const printMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.86, (W * 0.86 * 560) / 1024),
    new THREE.MeshStandardMaterial({ map: print.texture, transparent: true, roughness: 0.7 }),
  );
  printMesh.rotation.set(-Math.PI / 2, 0, Math.PI);
  printMesh.position.set(0, lidTop + 0.003, 0.04);
  lid.add(printMesh);

  // soft fabric ribbon on the front of the box: a strip from under the lid down the
  // front wall, tied in a floppy bow with two loops and long tails (not on the lid)
  const RB = 0.2; // ribbon width
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(RB, H, 0.008), satin);
  ribbon.position.set(0, 0, T / 2 + 0.004);
  ribbon.castShadow = true;
  frontWall.add(ribbon);

  const bow = new THREE.Group();
  bow.position.set(0, 0.06, T / 2 + 0.01);
  frontWall.add(bow);
  // in-plane normal of a path, tilted out of the wall so the ribbon shows its face
  const faceSide = (pts: THREE.Vector3[], out: number, flat: number) => (i: number, n: number) => {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n - 1, i + 1)];
    const nx = -(p1.y - p0.y), ny = p1.x - p0.x, l = Math.hypot(nx, ny) || 1;
    return new THREE.Vector3((nx / l) * flat, (ny / l) * flat, out);
  };
  // a loop: a soft teardrop of ribbon puffing out from the knot, drooping a little
  const loop = (dir: 1 | -1) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const o = (1 - Math.cos(a)) / 2; // 0 at the knot, 1 at the tip
      pts.push(new THREE.Vector3(dir * 0.5 * o, 0.17 * Math.sin(a) * (0.5 + 0.5 * o) - 0.1 * o * o, 0.05 * Math.sin(o * Math.PI)));
    }
    const m = new THREE.Mesh(strip(pts, faceSide(pts, 1, 0.55), RB * 0.85), satin);
    m.position.z = 0.07;
    m.rotation.set(0.15, dir * -0.12, 0);
    m.castShadow = true;
    return m;
  };
  bow.add(loop(1), loop(-1));
  const knot = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.16, 0.12, 3, 0.05), satin);
  knot.position.z = 0.06;
  knot.castShadow = true;
  bow.add(knot);
  // tails: fall from the knot and spread apart, lying on the box, with a soft twist
  const tail = (dir: 1 | -1, reach: number, drop: number) => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.02, -0.03, 0.06),
      new THREE.Vector3(dir * reach * 0.45, -drop * 0.3, 0.045),
      new THREE.Vector3(dir * reach * 0.8, -drop * 0.68, 0.025),
      new THREE.Vector3(dir * reach, -drop, 0.015),
    ]);
    const pts = c.getPoints(40);
    const m = new THREE.Mesh(strip(pts, faceSide(pts, 0.25, 1), RB * 0.8), satin);
    m.castShadow = true;
    return m;
  };
  bow.add(tail(1, 0.42, 0.55), tail(-1, 0.34, 0.6));

  const bowAnchor = new THREE.Object3D();
  bowAnchor.position.set(0, 0, 0.1);
  bow.add(bowAnchor);

  let build = 1, open = 0;
  function apply() {
    for (const w of walls) {
      const p = easeOutBack(seg(build, w.delay, w.delay + 0.42));
      w.pivot.rotation[w.axis] = w.flat * (1 - p);
    }
    const drop = seg(build, 0.62, 1);
    const fall = drop < 1 ? easeOutBack(drop) : 1;
    lid.visible = drop > 0;
    lid.position.set(0, H + (1 - fall) * 2.6 + open * 1.2, -open * 0.45);
    lid.rotation.set(-open * 0.5, (1 - fall) * 0.5, 0);
    bow.scale.setScalar(0.3 + 0.7 * easeOut(seg(build, 0.86, 1)));
  }
  apply();

  function setName(name: string, font: string) {
    const { ctx, canvas, texture } = print;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const text = name.trim() || "השם שלכם";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    let size = 190;
    ctx.font = `900 ${size}px ${font}`;
    while (ctx.measureText(text).width > canvas.width * 0.78 && size > 60) {
      size -= 6;
      ctx.font = `900 ${size}px ${font}`;
    }
    const y = canvas.height * 0.44;
    // deboss: light edge below, dark ink on top
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillText(text, canvas.width / 2, y + 3);
    ctx.fillStyle = "rgba(48,35,50,0.86)";
    ctx.fillText(text, canvas.width / 2, y);
    // thin rule + small spaced brand line
    ctx.fillStyle = "rgba(48,35,50,0.5)";
    ctx.fillRect(canvas.width / 2 - 60, canvas.height * 0.72, 120, 2);
    ctx.direction = "ltr";
    ctx.font = `600 26px ${font}`;
    ctx.letterSpacing = "10px";
    ctx.fillText("ADIDA  GIFT STUDIO", canvas.width / 2 + 5, canvas.height * 0.83);
    ctx.letterSpacing = "0px";
    texture.needsUpdate = true;
  }

  return {
    group,
    bowAnchor,
    setName,
    setBuild(t) {
      build = clamp01(t);
      apply();
    },
    setOpen(t) {
      open = clamp01(t);
      apply();
    },
  };
}
