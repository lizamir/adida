// Draws print designs (pattern + name) onto a canvas used as a 3D texture.
// Shapes are drawn as vinyl-cut silhouettes, like Adi's real pieces.

const TAU = Math.PI * 2;

/** Simple seeded random so patterns stay stable between redraws. */
function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function daisy(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    ctx.moveTo(x + Math.cos(a) * r * 0.55 + r * 0.42, y + Math.sin(a) * r * 0.55);
    ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42, 0, TAU);
  }
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.2, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function heart(ctx, x, y, s, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s / 30, s / 30);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-28, -8, -14, -30, 0, -16);
  ctx.bezierCurveTo(14, -30, 28, -8, 0, 10);
  ctx.fill();
  ctx.restore();
}

function leopardSpot(ctx, x, y, s, rot, rand) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineCap = "round";
  ctx.lineWidth = s * 0.34;
  ctx.beginPath();
  const start = rand() * TAU;
  ctx.arc(0, 0, s * 0.55, start, start + TAU * (0.55 + rand() * 0.25));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * 0.1, s * 0.05, s * 0.16, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function plant(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  // pot
  ctx.beginPath();
  ctx.moveTo(-s * 0.32, 0);
  ctx.lineTo(s * 0.32, 0);
  ctx.lineTo(s * 0.24, s * 0.42);
  ctx.lineTo(-s * 0.24, s * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-s * 0.38, -s * 0.08, s * 0.76, s * 0.1);
  // leaves
  const leaf = (a, l) => {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -l * 0.5, l * 0.16, l * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };
  ctx.translate(0, -s * 0.08);
  leaf(-0.6, s * 0.6);
  leaf(0, s * 0.75);
  leaf(0.6, s * 0.6);
  ctx.restore();
}

function leaf(ctx, x, y, s, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.6);
  ctx.bezierCurveTo(s * 0.55, -s * 0.3, s * 0.45, s * 0.35, 0, s * 0.5);
  ctx.bezierCurveTo(-s * 0.45, s * 0.35, -s * 0.55, -s * 0.3, 0, -s * 0.6);
  ctx.fill();
  ctx.fillRect(-s * 0.03, s * 0.45, s * 0.06, s * 0.25);
  ctx.restore();
}

function star(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * TAU - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const AUTUMN = ["#f08a24", "#e8a02a", "#d9542b", "#c9356b"];

/**
 * Fills the canvas with a repeating pattern.
 * density: shapes per 512px row, scale: shape size multiplier.
 */
export function drawPattern(ctx, type, color, w, h, { density = 5, scale = 1, seed = 3 } = {}) {
  if (type === "none") return;
  const rand = rng(seed);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const cell = w / density;
  const rows = Math.ceil(h / cell) + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < density + 1; c++) {
      const ox = (r % 2) * cell * 0.5;
      const x = c * cell + ox + (rand() - 0.5) * cell * 0.25;
      const y = r * cell + (rand() - 0.5) * cell * 0.25;
      const s = cell * 0.36 * scale * (0.8 + rand() * 0.4);
      const rot = (rand() - 0.5) * 1.2;
      if (type === "daisies") daisy(ctx, x, y, s);
      else if (type === "hearts") heart(ctx, x, y, s * 1.3, rot * 0.6);
      else if (type === "leopard") leopardSpot(ctx, x, y, s * 1.1, rot * 3, rand);
      else if (type === "plants") plant(ctx, x, y, s * 1.5, color);
      else if (type === "stars") star(ctx, x, y, s * 0.8, rot);
      else if (type === "leaves") {
        ctx.fillStyle = AUTUMN[Math.floor(rand() * AUTUMN.length)];
        leaf(ctx, x, y, s * 1.6, rot * 2);
      }
    }
  }
}

/** Metallic-looking fill for gold prints. */
export function inkStyle(ctx, hex, x0, y0, x1, y1) {
  if (hex.toLowerCase() !== "#d9a441") return hex;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#fff0b8");
  g.addColorStop(0.35, "#e2b04f");
  g.addColorStop(0.6, "#b8822a");
  g.addColorStop(1, "#f4cf74");
  return g;
}

/** Centered name in a script font, with a pill knock-out behind it when a pattern is under it. */
export function drawName(ctx, text, hex, cx, cy, size, { knock = false, maxWidth = 0, font = "'Fredoka', 'Great Vibes', cursive" } = {}) {
  if (!text) return;
  ctx.save();
  ctx.font = `700 ${size}px ${font}`;
  // shrink long phrases so they fit the printable area
  if (maxWidth && ctx.measureText(text).width > maxWidth) {
    size = Math.max(10, size * (maxWidth / ctx.measureText(text).width));
    ctx.font = `700 ${size}px ${font}`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = /[֐-׿]/.test(text) ? "rtl" : "ltr";
  // knock: true cuts a transparent pill (glass), a color string paints a pill (fabric).
  if (knock) {
    const m = ctx.measureText(text).width;
    if (typeof knock === "string") ctx.fillStyle = knock;
    else ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.roundRect(cx - m / 2 - size * 0.35, cy - size * 0.62, m + size * 0.7, size * 1.24, size * 0.6);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.fillStyle = inkStyle(ctx, hex, cx - size * 2, cy - size, cx + size * 2, cy + size);
  ctx.fillText(text, cx, cy);
  ctx.restore();
}

/** Makes a canvas of the given size and returns [canvas, ctx]. */
export function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}
