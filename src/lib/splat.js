// Procedural paint splats and ink spray as inline SVG (deterministic per seed).

function rng(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

/** A paint splat: wobbly blob with spikes and a few droplets. viewBox 0 0 200 200. */
export function splatSvg(color, seed = 1, className = "splat") {
  const r = rng(seed);
  const pts = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const spike = r() > 0.78;
    const rad = spike ? 72 + r() * 26 : 52 + r() * 12;
    pts.push([100 + Math.cos(a) * rad, 100 + Math.sin(a) * rad]);
  }
  // smooth closed path through points (Catmull-Rom → cubic)
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  const drops = Array.from({ length: 7 }, () => {
    const a = r() * Math.PI * 2;
    const dist = 80 + r() * 18;
    return `<circle cx="${(100 + Math.cos(a) * dist).toFixed(1)}" cy="${(100 + Math.sin(a) * dist).toFixed(1)}" r="${(1.5 + r() * 4).toFixed(1)}"/>`;
  }).join("");
  return `<svg class="${className}" viewBox="0 0 200 200" aria-hidden="true" fill="${color}"><path d="${d}Z"/>${drops}</svg>`;
}

/** Ink spray: many tiny dots denser toward one corner. */
export function spraySvg(color = "#17110f", seed = 3, className = "spray") {
  const r = rng(seed);
  const dots = Array.from({ length: 260 }, () => {
    const a = r() * Math.PI * 0.5 + Math.PI * 0.5;
    const dist = Math.pow(r(), 1.8) * 190;
    const x = 200 + Math.cos(a) * dist;
    const y = Math.sin(a) * dist;
    const size = (1 - dist / 200) * 3.2 * r() + 0.4;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(2)}"/>`;
  }).join("");
  return `<svg class="${className}" viewBox="0 0 200 200" aria-hidden="true" fill="${color}">${dots}</svg>`;
}
