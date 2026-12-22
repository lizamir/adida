// Prepares every picture of the home page from the generated originals (חומרים/עולם-v4) into public/img/world.
// Rooms: the round window becomes a real hole (transparent) and always sits at 50% / 46%, so the
// camera can fly through all of them on one axis. Gifts: trimmed cut-outs, brightened to the brand cream.
import sharp from "sharp";
const SRC = "../חומרים/עולם-v4/", OUT = "public/img/world/";
const FX = 0.5, FY = 0.46;

// measured windows: centre and radii, in pixels of the original
const ROOMS = {
  birth: ["birth.png", 636.5, 325, 194, 196.5, [1.13, 1.0, 1.1]],
  teachers: ["teachers.png", 651, 317, 202.5, 203.5, [1.16, 1.12, 1.13]],
  friend: ["friend.png", 641, 300, 204.5, 203.5, [1.1, 1.0, 1.05]],
  home: ["home.png", 643, 329.5, 226.5, 228, [1.13, 1.06, 1.09]],
  "birth-m": ["birth-m.jpg", 386.5, 702.5, 221, 237, [1.13, 1.0, 1.1]],
  "teachers-m": ["teachers-m.jpg", 381, 746, 208.5, 227.5, [1.16, 1.12, 1.13]],
  "friend-m": ["friend-m.jpg", 382.5, 691.5, 231, 242, [1.1, 1.0, 1.05]],
  "home-m": ["home-m.jpg", 386, 672.5, 244.5, 258, [1.13, 1.06, 1.09]],
};
const sizes = {};
for (const [id, [file, cx, cy, rx, ry, gain]] of Object.entries(ROOMS)) {
  const { data, info } = await sharp(SRC + file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const d = (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * rx - 2.5; // distance from the rim, a little outside it
      for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.min(255, data[i * 3 + c] * gain[c]);
      px[i * 4 + 3] = 255 * Math.max(0, Math.min(1, d + 0.5));
    }
  // crop so the window's centre lands exactly on the shared axis
  const cw = Math.floor(Math.min(cx / FX, (w - cx) / (1 - FX))), ch = Math.floor(Math.min(cy / FY, (h - cy) / (1 - FY)));
  const box = { left: Math.round(cx - cw * FX), top: Math.round(cy - ch * FY), width: cw, height: ch };
  const k = id.endsWith("-m") ? 1.4 : 1.6; // a little larger than the original, so the flight stays smooth
  const oh = Math.round(ch * k * (rx / ry)); // the windows of the tall rooms are slightly oval: make them round
  const cut = await sharp(px, { raw: { width: w, height: h, channels: 4 } }).extract(box).png().toBuffer();
  await sharp(cut).resize(Math.round(cw * k), oh, { fit: "fill", kernel: "lanczos3" }).sharpen({ sigma: 0.8 }).webp({ quality: 82, alphaQuality: 90 }).toFile(`${OUT}${id}.webp`);
  sizes[id] = { w: Math.round(cw * k), h: oh, r: +((rx + 2.5) * k).toFixed(1) };
}

const GIFTS = {
  onesie: ["onesie.png", null, 1.05], board: ["board.png", null, 1.03], pack: ["pack.png", null, 1.05], pacifier: ["pacifier.png", null, 1.1],
  tote: ["p1.png", [640, 0, 640, 720], 1.1], apron: ["p2.png", [640, 0, 640, 720], 1.12],
  candle: ["p3.png", [260, 0, 330, 720], 1.06], bottle: ["p3.png", [620, 0, 400, 720], 1.12], shirt: ["p4.png", [0, 0, 700, 720], 1.1],
};
for (const [id, [file, area, gain]] of Object.entries(GIFTS)) {
  let img = sharp(SRC + "cut/" + file).ensureAlpha();
  if (area) img = sharp(await img.extract({ left: area[0], top: area[1], width: area[2], height: area[3] }).png().toBuffer());
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, src = Buffer.from(data);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      // pull the edge in by a pixel, so no grey studio background is left around the gift
      let a = 255;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy;
        a = Math.min(a, X < 0 || Y < 0 || X >= w || Y >= h ? 0 : src[(Y * w + X) * 4 + 3]);
      }
      const [r, g, b] = [src[i], src[i + 1], src[i + 2]];
      // the hole of the board still shows the studio wall
      if (id === "board" && Math.max(r, g, b) - Math.min(r, g, b) < 24 && y < h * 0.34 && y > h * 0.22 && Math.abs(x - w * 0.505) < w * 0.045 && g > 120) a = 0;
      data[i] = Math.min(255, r * gain * 1.02); data[i + 1] = Math.min(255, g * gain * 0.975); data[i + 2] = Math.min(255, b * gain * 0.985);
      data[i + 3] = a;
    }
  const o = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  const t = await sharp(o).trim({ threshold: 8 }).resize({ height: area ? 900 : 1000, width: 1000, fit: "inside", kernel: "lanczos3" }).sharpen({ sigma: 0.7 }).webp({ quality: 86 }).toFile(`${OUT}${id}.webp`);
  sizes[id] = { w: t.width, h: t.height };
}

// the bow: satin is kept, red paper becomes only its shadow, so it can sit on any red surface
{
  const area = { left: 230, top: 300, width: 570, height: 490 };
  const { data, info } = await sharp(SRC + "bow.jpg").removeAlpha().extract(area).raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    const satin = Math.max(0, Math.min(1, (g / Math.max(1, r) - 0.36) / 0.16)); // red paper is about 0.15, satin 0.6 and up
    const shade = Math.max(0, Math.min(0.62, (0.86 - r / 168) * 1.25));
    const a = satin + shade * (1 - satin), s = satin / Math.max(a, 1e-4);
    px[i * 4] = Math.min(255, r * 1.03) * s + 50 * (1 - s); px[i * 4 + 1] = g * s; px[i * 4 + 2] = Math.min(255, b * 1.04) * s + 8 * (1 - s); 
    // melts into the arms of the ribbon at the edge of the picture
    const x = i % info.width, y = (i / info.width) | 0, e = Math.min(x, y, info.width - 1 - x, info.height - 1 - y);
    px[i * 4 + 3] = a * 255 * Math.min(1, e / 44);
  }
  const o = await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  await sharp(o).resize(1100, 946, { kernel: "lanczos3" }).sharpen({ sigma: 0.8 }).webp({ quality: 72, alphaQuality: 80, effort: 6 }).toFile(OUT + "bow.webp");
  // the four arms of the ribbon, each cut right where the bow ends, so the light continues
  const arm = (name, box, w, h) => sharp(SRC + "bow.jpg").extract(box).linear([1.03, 1, 1.04], [0, 0, 0]).resize(w, h, { fit: "fill" }).webp({ quality: 86 }).toFile(`${OUT}ribbon-${name}.webp`);
  await arm("top", { left: 460, top: 180, width: 90, height: 170 }, 225, 425);
  await arm("bottom", { left: 460, top: 736, width: 90, height: 130 }, 225, 325);
  await arm("left", { left: 160, top: 452, width: 85, height: 88 }, 212, 230);
  await arm("right", { left: 736, top: 452, width: 130, height: 88 }, 325, 230);
  // a long satin ribbon for the four steps: a clean piece, mirrored so it repeats without a seam
  {
    const c = await sharp(SRC + "bow.jpg").extract({ left: 459, top: 745, width: 92, height: 120 }).linear([1.05, 1.02, 1.06], [0, 0, 0]).resize(230, 300).png().toBuffer();
    const down = await sharp({ create: { width: 230, height: 600, channels: 3, background: "#f8b8cb" } }).composite([{ input: c, top: 0, left: 0 }, { input: await sharp(c).flip().toBuffer(), top: 300, left: 0 }]).png().toBuffer();
    await sharp(down).webp({ quality: 82 }).toFile(OUT + "satin-down.webp");
    await sharp(down).rotate(90).webp({ quality: 82 }).toFile(OUT + "satin.webp");
  }
  // linen: flat brand red with the paper's own weave, mirrored so it repeats without a seam
  const n = 200, p = await sharp(SRC + "bow.jpg").removeAlpha().extract({ left: 180, top: 130, width: n, height: n }).raw().toBuffer();
  const soft = await sharp(p, { raw: { width: n, height: n, channels: 3 } }).blur(14).raw().toBuffer();
  const t = Buffer.alloc(4 * n * n * 3), red = [196, 32, 59];
  for (let y = 0; y < 2 * n; y++) for (let x = 0; x < 2 * n; x++) {
    const i = ((y < n ? y : 2 * n - 1 - y) * n + (x < n ? x : 2 * n - 1 - x)) * 3, k = p[i] / soft[i];
    for (let c = 0; c < 3; c++) t[(y * 2 * n + x) * 3 + c] = Math.max(0, Math.min(255, red[c] * k));
  }
  await sharp(t, { raw: { width: 2 * n, height: 2 * n, channels: 3 } }).webp({ quality: 80 }).toFile(OUT + "linen.webp");
}
for (const id of ["cup", "mask"]) { const t = await sharp(`${SRC}cut/${id}.webp`).resize({ width: 1000, height: 1000, fit: "inside" }).webp({ quality: 86 }).toFile(`${OUT}${id}.webp`); sizes[id] = { w: t.width, h: t.height }; }
console.log(JSON.stringify(sizes));
