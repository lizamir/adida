// Flat printed fabric pieces built from a 2D outline: baby bodysuit, tote bag, sleep mask.
import * as THREE from "three";
import { liveTexture, fitCapUVs, weaveTexture } from "../materials.js";
import { drawPattern, drawName } from "../textures/patterns.js";

const weave = weaveTexture();

/** Mirrors a right-half outline into a closed THREE.Shape. */
function mirrored(points) {
  const shape = new THREE.Shape();
  const left = [...points].reverse().map(([x, y]) => [-x, y]);
  [...points, ...left].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return shape;
}

/** Builds a printable extruded piece. `draw(ctx,w,h,design)` paints the front. */
function printable(shape, { depth, bevel, base, texW, roughness = 0.85, draw }) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const w = b.max.x - b.min.x;
  const h = b.max.y - b.min.y;
  fitCapUVs(geo, b.min.x, b.min.y, w, h);
  geo.center();

  const print = liveTexture(texW, Math.round((texW * h) / w));
  const front = new THREE.MeshStandardMaterial({ map: print.texture, roughness, bumpMap: weave, bumpScale: 0.6 });
  const side = new THREE.MeshStandardMaterial({ color: base, roughness });
  const mesh = new THREE.Mesh(geo, [front, side]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  function setDesign(design) {
    const { ctx, canvas, texture } = print;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    draw(ctx, canvas.width, canvas.height, design);
    texture.needsUpdate = true;
  }
  return { mesh, setDesign };
}

/** Pattern on a separate layer so the name can knock out a clean pill behind it. */
function patternLayer(ctx, w, h, design, opts) {
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const l = layer.getContext("2d");
  drawPattern(l, design.pattern, design.colorHex, w, h, opts);
  return layer;
}

export function createOnesie({ base = "#fbf8f3", tex = 1 } = {}) {
  const shape = mirrored([
    [0, 0.84], [0.12, 0.83], [0.2, 0.92], [0.42, 0.9], [0.8, 0.6], [0.64, 0.36], [0.44, 0.48],
    [0.46, -0.3], [0.44, -0.5], [0.34, -0.62], [0.2, -0.66], [0.16, -0.95], [0, -0.95],
  ]);
  const piece = printable(shape, {
    depth: 0.06,
    bevel: 0.04,
    base,
    texW: Math.round(1024 * tex),
    draw(ctx, w, h, d) {
      const layer = patternLayer(ctx, w, h, d, { density: 7, scale: 0.7, seed: 11 });
      ctx.globalAlpha = d.text ? 0.9 : 1;
      ctx.drawImage(layer, 0, 0);
      ctx.globalAlpha = 1;
      drawName(ctx, d.text, d.colorHex, w / 2, h * 0.5, w * 0.12, { knock: d.pattern !== "none" && base, maxWidth: w * 0.7 });
    },
  });
  // snaps down the front placket
  const g = wrap(piece.mesh);
  const snapMat = new THREE.MeshStandardMaterial({ color: 0xe9e4dc, roughness: 0.35, metalness: 0.2 });
  [0.72, 0.5, 0.28].forEach((y) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 20), snapMat);
    s.rotation.x = Math.PI / 2;
    s.position.set(0, y, 0.075);
    g.add(s);
  });
  return { group: g, setDesign: piece.setDesign };
}

export function createTote({ base = "#efe6d4", tex = 1 } = {}) {
  const s = new THREE.Shape();
  const W = 0.62;
  const H = 0.72;
  s.moveTo(-W, -H);
  s.lineTo(W, -H);
  s.lineTo(W, H);
  s.lineTo(-W, H);
  s.closePath();
  const piece = printable(s, {
    depth: 0.05,
    bevel: 0.02,
    base,
    texW: Math.round(900 * tex),
    roughness: 0.95,
    draw(ctx, w, h, d) {
      // Adi's real tote: phrase on top, big mirror-gold princess silhouette below
      if (d.motif === "princess" && d.pattern === "none") {
        drawName(ctx, d.text, d.colorHex, w / 2, h * 0.17, w * 0.1, { maxWidth: w * 0.8 });
        drawPrincess(ctx, w, h, d.colorHex);
        return;
      }
      const layer = patternLayer(ctx, w, h, d, { density: 5, scale: 0.8, seed: 5 });
      ctx.drawImage(layer, 0, 0);
      drawName(ctx, d.text || "Adida", d.colorHex, w / 2, h * 0.52, w * 0.15, { knock: d.pattern !== "none" && base, maxWidth: w * 0.8 });
    },
  });
  const g = wrap(piece.mesh);
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc5, roughness: 0.95, bumpMap: weave });
  [-0.3, 0.3].forEach((x) => {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 10, 40, Math.PI), strapMat);
    strap.position.set(x, H + 0.02, 0);
    strap.castShadow = true;
    g.add(strap);
  });
  return { group: g, setDesign: piece.setDesign };
}

export function createMask({ base = "#1b2440", tex = 1 } = {}) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.2);
  s.bezierCurveTo(0.32, 0.36, 0.78, 0.36, 0.8, 0.02);
  s.bezierCurveTo(0.8, -0.3, 0.4, -0.36, 0.13, -0.2);
  s.quadraticCurveTo(0, -0.1, -0.13, -0.2);
  s.bezierCurveTo(-0.4, -0.36, -0.8, -0.3, -0.8, 0.02);
  s.bezierCurveTo(-0.78, 0.36, -0.32, 0.36, 0, 0.2);
  const piece = printable(s, {
    depth: 0.04,
    bevel: 0.07,
    base,
    texW: Math.round(1024 * tex),
    roughness: 0.55,
    draw(ctx, w, h, d) {
      const ink = d.colorHex === "#23306b" || d.colorHex === "#1a1612" ? "#f3e7d3" : d.colorHex;
      const layer = patternLayer(ctx, w, h, { ...d, colorHex: ink }, { density: 8, scale: 0.6, seed: 9 });
      ctx.globalAlpha = 0.55;
      ctx.drawImage(layer, 0, 0);
      ctx.globalAlpha = 1;
      drawName(ctx, d.text || "Sweet dreams", ink, w / 2, h * 0.5, w * 0.1, {
        knock: d.pattern !== "none" && base,
        maxWidth: w * 0.6,
        font: "'Great Vibes', 'Gveret Levin', cursive",
      });
    },
  });
  return { group: wrap(piece.mesh), setDesign: piece.setDesign };
}

/** Simplified princess silhouette (crown, bun, ball gown) in mirror gold. */
function drawPrincess(ctx, w, h, hex) {
  const g = ctx.createLinearGradient(w * 0.2, h * 0.3, w * 0.8, h * 0.95);
  const gold = hex.toLowerCase() === "#d9a441";
  g.addColorStop(0, gold ? "#fff2b0" : hex);
  g.addColorStop(0.35, gold ? "#e6b23c" : hex);
  g.addColorStop(0.55, gold ? "#9c6a12" : hex);
  g.addColorStop(0.8, gold ? "#f7d56a" : hex);
  g.addColorStop(1, gold ? "#b8841f" : hex);
  ctx.save();
  ctx.fillStyle = g;
  const cx = w * 0.5;
  const s = w / 100;
  ctx.beginPath();
  // gown
  ctx.moveTo(cx - 8 * s, h * 0.55);
  ctx.bezierCurveTo(cx - 14 * s, h * 0.66, cx - 34 * s, h * 0.8, cx - 40 * s, h * 0.93);
  ctx.lineTo(cx + 40 * s, h * 0.93);
  ctx.bezierCurveTo(cx + 34 * s, h * 0.8, cx + 14 * s, h * 0.66, cx + 8 * s, h * 0.55);
  // bodice and shoulders
  ctx.bezierCurveTo(cx + 9 * s, h * 0.5, cx + 13 * s, h * 0.47, cx + 12 * s, h * 0.44);
  ctx.bezierCurveTo(cx + 8 * s, h * 0.42, cx + 4 * s, h * 0.42, cx + 3 * s, h * 0.4);
  ctx.lineTo(cx - 3 * s, h * 0.4);
  ctx.bezierCurveTo(cx - 4 * s, h * 0.42, cx - 8 * s, h * 0.42, cx - 12 * s, h * 0.44);
  ctx.bezierCurveTo(cx - 13 * s, h * 0.47, cx - 9 * s, h * 0.5, cx - 8 * s, h * 0.55);
  ctx.fill();
  // head, bun, crown
  ctx.beginPath();
  ctx.ellipse(cx - 1 * s, h * 0.355, 7 * s, 8 * s, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 6 * s, h * 0.325, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 7 * s, h * 0.3);
  [[-5.5, 0.265], [-3.5, 0.292], [-1, 0.255], [1.5, 0.29], [4, 0.262], [5.5, 0.3]].forEach(([x, y]) => ctx.lineTo(cx + x * s, h * y));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wrap(mesh) {
  const g = new THREE.Group();
  g.add(mesh);
  return g;
}
