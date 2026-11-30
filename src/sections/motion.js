// Motion layer:
// 1. Jelly wave dividers between sections: the edge of each section ripples,
//    swells with scroll speed and bulges toward the pointer.
// 2. A hairline that travels down the page in the side margins only (never over
//    text), crossing sides in the quiet gaps between sections.
// 3. Floating brand stickers with parallax, and word-by-word title reveals.
// Everything settles to a still state with reduced motion.
import { MARKS, MARK_COLORS } from "../lib/logo.js";
import { motionAllowed, onMotionChange } from "../lib/motion.js";

const SECTIONS = ["#collection", "#how", "#studio", "#moments", "#faq", ".footer"];
const WAVE_H = 90;

const markSvg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARKS[k]}" fill="${MARK_COLORS[k]}"/></svg>`;

/** Splits titles into words so they can rise in one after another. */
function splitTitles() {
  document.querySelectorAll("[data-reveal] .title").forEach((t) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(part);
            const w = document.createElement("span");
            w.className = "w";
            w.style.setProperty("--wi", i++);
            w.textContent = part;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(t);
  });
}

/** Inserts a wave divider before each section, filled with that section's color. */
function buildWaves() {
  const svgNS = "http://www.w3.org/2000/svg";
  return SECTIONS.map((sel) => {
    const section = document.querySelector(sel);
    if (!section) return null;
    const sep = document.createElement("div");
    sep.className = "wave-sep";
    sep.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("preserveAspectRatio", "none");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("fill", getComputedStyle(section).backgroundColor);
    svg.append(path);
    sep.append(svg);
    section.before(sep);
    return { sep, svg, path, phase: Math.random() * 6, amp: 0 };
  }).filter(Boolean);
}

/** Smooth closed wave path through sampled heights (Catmull-Rom → cubic). */
function wavePath(w, h, ys) {
  const n = ys.length - 1;
  const pts = ys.map((y, i) => [(i / n) * w, y]);
  let d = `M0,${h} L0,${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, n)];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return `${d} L${w},${h} Z`;
}

/** Builds the traveling hairline. Lives in the side margins; hidden when margins are too narrow. */
function buildLine(waves) {
  const main = document.querySelector("main");
  const first = document.querySelector(SECTIONS[0]);
  const end = document.querySelector(".footer");
  if (!main || !first || !end) return null;
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.classList.add("travel-line");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svgNS, "path");
  const head = document.createElementNS(svgNS, "g");
  head.innerHTML = `<circle r="9" fill="#c8106f"/><path d="${MARKS.heart}" fill="#fff" transform="translate(-5 -5.4) scale(.42)"/>`;
  svg.append(path, head);
  main.append(svg);

  let len = 0;
  function layout() {
    const w = main.clientWidth;
    const content = Math.min(1280, w - 2 * Math.min(Math.max(w * 0.04, 16), 56));
    const margin = (w - content) / 2;
    svg.style.display = margin < 70 ? "none" : "";
    if (margin < 70) return (len = 0);
    const top = first.offsetTop + 120;
    const bottom = end.offsetTop - 40;
    const h = bottom - top;
    svg.style.top = `${top}px`;
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

    const xL = margin * 0.45;
    const xR = w - margin * 0.45;
    const wig = margin * 0.18;
    // crossing points: the gaps between sections (where the wave dividers sit)
    const cuts = waves.map((wv) => wv.sep.offsetTop - top).filter((y) => y > 80 && y < h - 40);
    let side = 0;
    let y = 0;
    let x = xL;
    let d = `M ${x} 0`;
    const legs = [...cuts, h];
    legs.forEach((cut, k) => {
      // gentle wiggle down this side
      const span = cut - 60 - y;
      const steps = Math.max(1, Math.round(span / 260));
      for (let s = 1; s <= steps; s++) {
        const ny = y + (span * s) / steps;
        const nx = (side ? xR : xL) + (s % 2 ? wig : -wig) * (side ? -1 : 1);
        d += ` S ${nx} ${ny - span / steps / 2}, ${nx} ${ny}`;
      }
      y = cut - 60;
      if (k < legs.length - 1) {
        // cross to the other side inside the quiet gap
        side = 1 - side;
        const tx = side ? xR : xL;
        d += ` C ${side ? xL : xR} ${y + 70}, ${tx} ${y + 50}, ${tx} ${y + 120}`;
        y += 120;
      }
      x = side ? xR : xL;
    });
    path.setAttribute("d", d);
    len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    update();
  }

  function update() {
    if (!len) return;
    const rect = svg.getBoundingClientRect();
    const p = Math.min(Math.max((window.innerHeight * 0.6 - rect.top) / rect.height, 0), 1);
    const drawn = motionAllowed() ? p : 1;
    path.style.strokeDashoffset = `${len * (1 - drawn)}`;
    const pt = path.getPointAtLength(len * drawn);
    head.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    head.style.opacity = drawn > 0.01 && drawn < 0.995 ? 1 : 0;
  }
  return { layout, update };
}

/** Floating brand stickers in a few sections, drifting with scroll. */
function addStickers() {
  const spots = [
    ["#collection", "heart", "6%", "16%", 46, -0.22],
    ["#collection", "sparkle", "91%", "58%", 36, 0.3],
    ["#studio", "daisy", "3%", "8%", 42, 0.25],
    ["#faq", "heart", "5%", "34%", 38, 0.2],
    ["#faq", "daisy", "93%", "72%", 44, -0.2],
  ];
  return spots
    .map(([sel, k, x, y, size, speed]) => {
      const host = document.querySelector(sel);
      if (!host) return null;
      const el = document.createElement("span");
      el.className = "float-mark";
      el.innerHTML = markSvg(k);
      el.style.cssText = `inset-inline-start:${x};top:${y};width:${size}px;height:${size}px`;
      host.append(el);
      return { el, host, speed, phase: Math.random() * 6 };
    })
    .filter(Boolean);
}

export function initMotion() {
  splitTitles();
  const waves = buildWaves();
  const line = buildLine(waves);
  const stickers = addStickers();

  let lastY = window.scrollY;
  let velocity = 0;
  let mouseX = 0.5;
  let t = 0;
  let raf = 0;
  window.addEventListener("pointermove", (e) => (mouseX = e.clientX / window.innerWidth));

  function frame() {
    const y = window.scrollY;
    velocity += (y - lastY - velocity) * 0.12;
    lastY = y;
    t += 0.016;
    const moving = motionAllowed();
    const vh = window.innerHeight;

    waves.forEach((wv) => {
      const r = wv.sep.getBoundingClientRect();
      if (r.top < -WAVE_H || r.top > vh + WAVE_H) return;
      const w = wv.sep.clientWidth;
      // swell with scroll speed, settle when still; rise as the edge enters view
      const target = moving ? Math.min(14 + Math.abs(velocity) * 1.6, 70) : 10;
      wv.amp += (target - wv.amp) * 0.08;
      const enter = Math.min(Math.max((vh - r.top) / (vh * 0.6), 0), 1);
      const ys = Array.from({ length: 11 }, (_, i) => {
        const x = i / 10;
        const ripple = moving ? Math.sin(x * 7 + t * 1.6 + wv.phase) * 0.35 + Math.sin(x * 3.1 - t * 0.9) * 0.25 : Math.sin(x * Math.PI) * 0.4;
        const bulge = moving ? Math.exp(-(((x - (1 - mouseX)) * 3.2) ** 2)) * 0.9 : 0;
        return WAVE_H - 4 - (wv.amp * (ripple + bulge) + 16) * (0.35 + 0.65 * enter);
      });
      wv.svg.setAttribute("viewBox", `0 0 ${w} ${WAVE_H}`);
      wv.path.setAttribute("d", wavePath(w, WAVE_H, ys));
    });

    stickers.forEach((s) => {
      const r = s.host.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const off = moving ? (r.top + r.height / 2 - vh / 2) * s.speed : 0;
      const bob = moving ? Math.sin(t * 1.4 + s.phase) * 6 : 0;
      s.el.style.transform = `translateY(${off + bob}px) rotate(${moving ? Math.sin(t + s.phase) * 10 : 0}deg)`;
    });
    line?.update();
    raf = requestAnimationFrame(frame);
  }

  const start = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  };
  const relayout = () => line?.layout();
  window.addEventListener("load", relayout);
  window.addEventListener("resize", relayout);
  new ResizeObserver(relayout).observe(document.body);
  onMotionChange(start);
  relayout();
  start();
}
