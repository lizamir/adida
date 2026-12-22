// Cuts the rendered words (archive/jewels-src/words.html, 2400 x 1000 a row, 720px = 1em) into public/img/words.
import sharp from "sharp";
const [sheet] = process.argv.slice(2);
await Promise.all(["friend", "birth", "teachers", "home"].map(async (id, i) => {
  const row = await sharp(sheet).extract({ left: 0, top: i * 1000, width: 2400, height: 1000 }).png().toBuffer();
  const r = await sharp(row).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).webp({ quality: 84, alphaQuality: 95 }).toFile(`public/img/words/${id}.webp`);
  console.log(id, r.width, r.height, "em", (r.width / 720).toFixed(3), r.size);
}));
