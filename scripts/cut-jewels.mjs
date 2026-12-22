// Cuts the sheet of rendered jewels (3 x 2, 600px each) into public/img/jewels. node scripts/cut-jewels.mjs <sheet.png>
import sharp from "sharp";
const ids = ["button-milk", "button-red", "button-pink", "spool-red", "spool-pink"];
for (const [i, id] of ids.entries()) {
  const cell = await sharp(process.argv[2]).extract({ left: (i % 3) * 600, top: Math.floor(i / 3) * 600, width: 600, height: 600 }).png().toBuffer();
  const r = await sharp(cell).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).resize({ width: 360 }).webp({ quality: 86, alphaQuality: 95 }).toFile(`public/img/jewels/${id}.webp`);
  console.log(id, r.width, r.height, r.size);
}
