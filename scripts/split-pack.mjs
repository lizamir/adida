// Cuts the photo of the open gift box (pack.webp) into layers for the closing film:
//   box-lid.webp   the raised lid, with the card painted out
//   box-in.webp    the inside of the box, empty, lined with tissue paper
//   box-front.webp the front wall with its bow: everything that falls in goes behind it
// All three keep the photo's own 721 x 1000 frame. Run: node scripts/split-pack.mjs
import sharp from "sharp";

const DIR = "public/img/world/", W = 721, H = 1000;
const HINGE = 470, RIM = 733; // where the lid meets the box, and the top edge of the front wall
const src = await sharp(DIR + "pack.webp").ensureAlpha().png().toBuffer();
const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`);
const save = (img, name) => img.webp({ quality: 84, alphaQuality: 90 }).toFile(DIR + name);
const masked = async (img, shape) => sharp(img).composite([{ input: svg(shape), blend: "dest-in" }]).png().toBuffer();
const layer = (base) => sharp({ create: { width: W, height: H, channels: 4, background: "#0000" } }).composite(base);

// front wall
await save(sharp(await masked(src, `<rect y="${RIM}" width="${W}" height="${H - RIM}" fill="#fff"/>`)), "box-front.webp");

// lid: a clean piece of the same cloth, taken from above the card, covers the card and its shadow
const patch = await sharp(src).extract({ left: 200, top: 132, width: 450, height: 200 }).png().toBuffer();
const soft = await layer([{ input: patch, left: 200, top: 276 }]).png().toBuffer();
const patched = await masked(soft, `<defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs><rect x="226" y="304" width="400" height="200" fill="#fff" filter="url(#b)"/>`);
const lid = await sharp(src).composite([{ input: patched }]).png().toBuffer();
await save(sharp(await masked(lid, `<rect width="${W}" height="${HINGE}" fill="#fff"/>`)), "box-lid.webp");

// inside: the same cloth in shade on the walls, crumpled tissue on the floor
const cloth = await sharp(src).extract({ left: 90, top: 20, width: 540, height: 290 }).resize(W, 300, { fit: "fill" }).png().toBuffer();
const wall = await masked(await layer([{ input: cloth, left: 0, top: 460 }]).png().toBuffer(), `<path d="M74 ${HINGE - 1}H658L717 ${RIM + 6}H6Z" fill="#fff"/>`);
const shade = svg(`<defs>
  <linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0010" stop-opacity=".18"/><stop offset="1" stop-color="#3a0010" stop-opacity=".62"/></linearGradient>
  <linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="#3a0010" stop-opacity=".2"/><stop offset="1" stop-color="#3a0010" stop-opacity=".6"/></linearGradient></defs>
  <path d="M74 469H658L630 700H98Z" fill="url(#d)"/><path d="M74 469L98 700V740H6Z" fill="url(#l)"/><path d="M658 469L630 700V740H717Z" fill="#3a0010" fill-opacity=".5"/>
  <path d="M7 738L74 470" stroke="#e2435c" stroke-width="2.5" stroke-opacity=".8"/><path d="M717 738L658 470" stroke="#e2435c" stroke-width="2.5" stroke-opacity=".6"/>`);
const paper = await sharp(svg(`<defs><filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.006 0.012" numOctaves="3" seed="4"/><feDiffuseLighting surfaceScale="34" lighting-color="#fff2e2" diffuseConstant="1.12"><feDistantLight azimuth="235" elevation="56"/></feDiffuseLighting></filter></defs><rect width="${W}" height="${H}" filter="url(#p)"/>`)).blur(0.8).linear([0.3, 0.34, 0.32], [176, 140, 142]).png().toBuffer();
// torn, uneven upper edge
const edge = "M20 740L28 676C44 668 40 640 58 634 74 626 66 604 88 596 104 588 100 578 128 574L150 582 196 556C214 566 232 560 250 566L296 548 318 562C350 552 366 566 398 556L436 570 470 552C500 556 516 568 540 562L566 574 604 570C622 586 616 604 640 612L650 640C672 646 668 664 688 672L704 740Z";
const tissue = await masked(paper, `<path d="${edge}" fill="#fff"/>`);
const depth = svg(`<defs><radialGradient id="r" cx=".5" cy=".86" r=".62"><stop offset="0" stop-color="#5a1420" stop-opacity=".5"/><stop offset=".6" stop-color="#5a1420" stop-opacity=".22"/><stop offset="1" stop-color="#5a1420" stop-opacity="0"/></radialGradient></defs><path d="${edge}" fill="url(#r)"/>`);
await save(layer([{ input: wall }, { input: shade }, { input: tissue }, { input: depth }]), "box-in.webp");
