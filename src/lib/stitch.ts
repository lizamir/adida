// Turns a name into part of a product photo (Liz, 21.12: "delicate, and not pasted on").
// It works on the pixels: the letters get a height, the photo's own light and folds fall on them,
// and each material is made differently:
//   thread: satin stitch. Slanted threads, a raised middle, a sheen, a small shadow in the cloth
//   wood:   a burnt, pressed-in line that keeps the grain
//   print:  ink that sinks into the paper
export type Finish = "thread" | "wood" | "print";
export type StitchOptions = {
  x: number; y: number; max: number; size: number; rot?: number; // place, in photo pixels
  text: string; dir: "rtl" | "ltr";
  family: string; weight: number;
  hex: string; finish: Finish;
  grow?: number; // extra stroke width, as a share of the font size (thin letterings need body)
  scale: number; // output pixels per photo pixel
};

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const box = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

// separable box blur, run twice: close enough to a gaussian and quick
function blur(src: Float32Array<ArrayBuffer>, w: number, h: number, r: number) {
  r = Math.max(1, Math.round(r));
  let a = src;
  const n = r * 2 + 1;
  for (let pass = 0; pass < 2; pass++) {
    const b = new Float32Array(w * h), c = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let x = -r; x < w; x++) {
        if (x + r < w) s += a[y * w + x + r];
        if (x - r - 1 >= 0) s -= a[y * w + x - r - 1];
        if (x >= 0) b[y * w + x] = s / n;
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y < h; y++) {
        if (y + r < h) s += b[(y + r) * w + x];
        if (y - r - 1 >= 0) s -= b[(y - r - 1) * w + x];
        if (y >= 0) c[y * w + x] = s / n;
      }
    }
    a = c;
  }
  return a;
}

/** Paints the name and returns a transparent canvas plus where it sits on the photo (photo pixels). */
export function paintName(photo: CanvasImageSource, pw: number, ph: number, o: StitchOptions) {
  const k = o.scale;
  const probe = box(8, 8).getContext("2d")!;
  probe.font = `${o.weight} 100px ${o.family}`;
  probe.direction = o.dir;
  const m = probe.measureText(o.text);
  const em = Math.max(0.3, m.width / 100);
  const size = Math.min(o.size, o.max / em);
  const rot = ((o.rot ?? 0) * Math.PI) / 180;
  // a box that holds the turned text with room for its shadow
  const tw = size * em + size * 0.5, th = size * 1.9;
  const bw = Math.ceil(Math.abs(tw * Math.cos(rot)) + Math.abs(th * Math.sin(rot)));
  const bh = Math.ceil(Math.abs(tw * Math.sin(rot)) + Math.abs(th * Math.cos(rot)));
  const left = Math.round(o.x - bw / 2), top = Math.round(o.y - bh / 2);
  const W = Math.round(bw * k), H = Math.round(bh * k);

  const ink = box(W, H).getContext("2d", { willReadFrequently: true })!;
  ink.translate(W / 2, H / 2);
  ink.rotate(rot);
  ink.scale(k, k);
  ink.font = `${o.weight} ${size}px ${o.family}`;
  ink.direction = o.dir;
  ink.textAlign = "center";
  // centred on the letters themselves, not on the font's line box
  const up = (m.actualBoundingBoxAscent * size) / 100, down = (m.actualBoundingBoxDescent * size) / 100;
  const base = (up - down) / 2;
  ink.lineJoin = ink.lineCap = "round";
  ink.fillText(o.text, 0, base);
  if (o.grow) {
    ink.lineWidth = o.grow * size;
    ink.strokeText(o.text, 0, base);
  }
  const mask = ink.getImageData(0, 0, W, H).data;

  const under = box(W, H).getContext("2d", { willReadFrequently: true })!;
  under.drawImage(photo, -left * k, -top * k, pw * k, ph * k);
  const pic = under.getImageData(0, 0, W, H).data;

  const N = W * H;
  let A = new Float32Array(N);
  const L = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    A[i] = mask[i * 4 + 3] / 255;
    L[i] = (0.3 * pic[i * 4] + 0.59 * pic[i * 4 + 1] + 0.11 * pic[i * 4 + 2]) / 255;
  }
  if (o.finish !== "wood") A = blur(A, W, H, 1); // as soft as the photo around it
  const px = size * k; // letter size in output pixels: every detail below follows it
  const body = blur(A, W, H, px * 0.022);
  const cast = blur(A, W, H, px * 0.03);
  const folds = blur(L, W, H, px * 0.05); // the light on the cloth, without its weave
  let sum = 0, cnt = 0;
  for (let i = 0; i < N; i++) if (A[i] > 0.5) (sum += folds[i]), cnt++;
  const mean = cnt ? sum / cnt : 0.7;

  const out = box(W, H);
  const oc = out.getContext("2d")!;
  const img = oc.createImageData(W, H), D = img.data;
  const [r0, g0, b0] = rgb(o.hex);
  const dark = 0.3 * r0 + 0.59 * g0 + 0.11 * b0 < 110;
  const pale = 0.3 * r0 + 0.59 * g0 + 0.11 * b0 > 200;
  // threads lie across the letters on a slant; `along` runs with a thread, `over` crosses them
  const slant = rot - 0.62;
  const ax = Math.cos(slant), ay = Math.sin(slant);
  const pitch = Math.max(2.1, px * 0.0155);
  const at = (f: Float32Array, x: number, y: number) => f[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  const sh = Math.max(1, Math.round(px * 0.014));

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4;
      const shade = at(cast, x - sh, y - sh * 2);
      if (shade < 0.004 && A[i] === 0 && body[i] < 0.004) continue;
      const gx = at(body, x + 1, y) - at(body, x - 1, y), gy = at(body, x, y + 1) - at(body, x, y - 1);
      const slope = (-gx * 0.5 - gy * 0.85) * px * 0.03; // light comes from the top, a little left
      const light = Math.pow(folds[i] / mean, 1.15);
      let cr = 0, cg = 0, cb = 0, a = 0, under = 0;
      if (o.finish === "thread") {
        const over = -x * ay + y * ax, n = Math.floor(over / pitch), f = over / pitch - n;
        const jag = (noise(n) - 0.5) * pitch * 0.7; // each thread ends a hair before or after the next
        a = Math.min(1, at(A, Math.round(x + ax * jag), Math.round(y + ay * jag)) * 1.05);
        const round = Math.sin(Math.PI * f); // the thread itself is round
        const lift = dark ? 1.25 : pale ? 1.17 : 1; // pale thread must not turn grey
        const v = (0.8 + 0.15 * round + (noise(n + 91) - 0.5) * 0.12 + Math.max(-0.3, Math.min(0.26, -slope * 0.55)) * 0.62) * light * lift;
        const sheen = Math.max(0, body[i] - 0.55) * round * (dark ? 16 : 8) * light;
        // a touch of the cloth's own colour bounces into the thread
        cr = (r0 * v + sheen) * 0.92 + pic[j] * 0.08;
        cg = (g0 * v + sheen * 0.94) * 0.92 + pic[j + 1] * 0.08;
        cb = (b0 * v + sheen * 0.9) * 0.92 + pic[j + 2] * 0.08;
        under = Math.min(0.32, shade * 0.36);
      } else if (o.finish === "wood") {
        a = A[i] * 0.92;
        const grain = Math.pow(L[i] / Math.max(0.05, folds[i]), 1.5) * light;
        const edge = Math.max(-0.35, Math.min(0.5, slope * 1.1));
        const v = (0.86 + edge) * grain;
        cr = r0 * v; cg = g0 * v; cb = b0 * v;
        under = 0;
      } else {
        const p = L[i] / Math.max(0.05, folds[i]);
        a = A[i] * (0.86 + (noise(i % 9973) - 0.5) * 0.1);
        const v = light * Math.min(1.25, 0.35 + 0.65 * p);
        cr = r0 * v; cg = g0 * v; cb = b0 * v;
      }
      const all = a + under * (1 - a);
      if (all <= 0) continue;
      // the shadow takes the colour of the cloth, only darker
      const s = under * (1 - a);
      D[j] = (cr * a + pic[j] * 0.3 * s) / all;
      D[j + 1] = (cg * a + pic[j + 1] * 0.24 * s) / all;
      D[j + 2] = (cb * a + pic[j + 2] * 0.22 * s) / all;
      D[j + 3] = all * 255;
    }
  oc.putImageData(img, 0, 0);
  return { canvas: out, x: left, y: top, w: bw, h: bh };
}
