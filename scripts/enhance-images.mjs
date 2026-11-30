// Enhances Adi's raw phone photos into consistent catalog shots.
// Steps per photo: crop to the product, optional "portrait mode" background blur
// (sharp product inside a feathered mask, blurred room outside), warm grade,
// local contrast, sharpen, soft vignette, export WebP in two sizes.
// Run: npm run images
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = "assets-src";
const OUT = "public/images/products";

/**
 * crop: region of the 1500x2000 original that holds the product.
 * focus: rounded rect (in cropped coordinates) kept sharp; everything else is blurred.
 */
const PHOTOS = [
  { name: "bundle-little-miss", crop: { left: 0, top: 470, width: 1500, height: 1460 } },
  { name: "sleep-mask", crop: { left: 60, top: 1090, width: 1400, height: 880 } },
  {
    name: "cup-daisies",
    crop: { left: 250, top: 120, width: 1050, height: 1880 },
    focus: { x: 210, y: 40, w: 640, h: 1840, r: 120 },
  },
  { name: "tote-gold", crop: { left: 0, top: 230, width: 1500, height: 1700 } },
  {
    name: "cup-leopard",
    crop: { left: 280, top: 60, width: 1050, height: 1880 },
    focus: { x: 180, y: 0, w: 760, h: 1880, r: 120 },
  },
  { name: "candle-jar", crop: { left: 0, top: 120, width: 1500, height: 1760 } },
  { name: "onesie-lion", crop: { left: 0, top: 260, width: 1500, height: 1700 } },
];

/** Feathered white rounded-rect on black, used as an alpha mask. */
function maskSvg(w, h, f) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><filter id="b"><feGaussianBlur stdDeviation="38"/></filter></defs>
    <rect width="100%" height="100%" fill="black"/>
    <rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="${f.r}" fill="white" filter="url(#b)"/>
  </svg>`);
}

/** Soft dark edges to pull the eye to the center. */
function vignetteSvg(w, h) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="v" cx="50%" cy="48%" r="75%">
      <stop offset="55%" stop-color="#fff"/><stop offset="100%" stop-color="#b9a99a"/>
    </radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#v)"/>
  </svg>`);
}

/** Warm, slightly richer grade with gentle contrast. */
function grade(img) {
  return img
    .recomb([
      [1.05, 0.0, 0.0],
      [0.0, 1.0, 0.0],
      [0.0, 0.0, 0.93],
    ])
    .modulate({ brightness: 1.03, saturation: 1.14 })
    .linear(1.08, -8)
    .sharpen({ sigma: 1.1, m1: 0.6, m2: 2.2 });
}

async function enhance({ name, crop, focus }) {
  const base = sharp(path.join(SRC, `${name}.jpeg`)).extract(crop);
  let buf = await grade(base.clone()).toBuffer();

  if (focus) {
    const blurred = await sharp(buf).blur(40).modulate({ brightness: 0.96 }).toBuffer();
    const sharpCut = await sharp(buf)
      .ensureAlpha()
      .composite([{ input: maskSvg(crop.width, crop.height, focus), blend: "dest-in" }])
      .png()
      .toBuffer();
    buf = await sharp(blurred).composite([{ input: sharpCut }]).toBuffer();
  }

  buf = await sharp(buf)
    .composite([{ input: vignetteSvg(crop.width, crop.height), blend: "multiply" }])
    .toBuffer();

  for (const width of [1200, 640]) {
    await sharp(buf)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(OUT, `${name}-${width}.webp`));
  }
  console.log("✓", name);
}

await mkdir(OUT, { recursive: true });
for (const p of PHOTOS) await enhance(p);
