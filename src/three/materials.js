// Reusable materials and procedural textures (wood, fabric weave, glass).
import * as THREE from "three";
import { makeCanvas } from "./textures/patterns.js";

/** Clear glass with a soft reflection, cheap enough for mobile. */
export function glass() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    metalness: 0,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.6,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

/** Bamboo/wood grain drawn on a canvas. */
export function woodTexture(base = "#c99a62", line = "#a87a45", rings = false) {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = line;
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.15 + Math.random() * 0.25;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    if (rings) ctx.arc(256, 256, i * 4 + Math.random() * 3, 0, Math.PI * 2);
    else {
      const y = Math.random() * 512;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + 6, 340, y - 6, 512, y + 3);
    }
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fine fabric weave used as a bump/roughness hint. */
export function weaveTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) {
    ctx.fillStyle = i % 8 ? "#8c8c8c" : "#747474";
    ctx.fillRect(i, 0, 2, 256);
    ctx.fillRect(0, i, 256, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  return t;
}

/** Canvas-backed texture that can be redrawn in place. */
export function liveTexture(w, h) {
  const [canvas, ctx] = makeCanvas(w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, ctx, texture };
}

/** Maps ExtrudeGeometry cap UVs (shape units) onto 0..1 using the shape bounds. */
export function fitCapUVs(geometry, minX, minY, width, height) {
  const uv = geometry.attributes.uv;
  const pos = geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) - minX) / width, (pos.getY(i) - minY) / height);
  }
  uv.needsUpdate = true;
}
