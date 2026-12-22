// Median face colour of each rendered 3D word against its poster, also under colour blindness. node scripts/word-tones.mjs
import sharp from "sharp";
import { ratio, SEE } from "./contrast.mjs";
for (const [id, bg] of [["friend", "#f8b8cb"], ["birth", "#c4203b"], ["teachers", "#fff4e2"], ["home", "#f8b8cb"]]) {
  const { data: d } = await sharp(`public/img/words/${id}.webp`).raw().toBuffer({ resolveWithObject: true });
  const px = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250 && d[i] > 150) px.push([d[i], d[i + 1], d[i + 2]]); // the front, not the dark sides
  const mid = [0, 1, 2].map((k) => px.map((p) => p[k]).sort((a, b) => a - b)[px.length >> 1]);
  const hex = "#" + mid.map((v) => v.toString(16).padStart(2, "0")).join("");
  const r = Object.entries(SEE).map(([k, m]) => [k, ratio(hex, bg, m)]);
  console.log(r.every(([, v]) => v >= 3) ? "PASS" : "FAIL", id, hex, "on", bg, r.map(([k, v]) => `${k} ${v.toFixed(2)}`).join("  "));
}
