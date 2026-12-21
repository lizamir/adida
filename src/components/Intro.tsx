"use client";
// Opening (Liz, 17.12, round 6): a lavender curtain with a pink gift tag carrying the
// Adida logo, hanging on a cord from far above. While the page loads the tag sways
// a little; then it swings up to the right and makes ONE big swing to the left. The
// cord is a wipe line: the curtain stays only on its left, so the swing uncovers the
// hero (the 3D gift box) behind it. Runs on a full page load only (first visit or refresh), about 2.5s, with a skip
// button; skipped completely with reduced motion. Replaces the old Loader and fires
// the same "adida:ready" event, so the box starts building as it is uncovered.
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { rightOfLine, type Pt } from "@/lib/pendulum";

const REST_Y = 0.5; // tag eyelet height at rest, share of the screen
const WIND = 0.6; // seconds: swing up to the right
const SWEEP = 1.15; // seconds: the one swing across (half a pendulum period)
const MIN_LOAD = 1.0; // long enough to read the logo
const MAX_LOAD = 1.8;

// Plays on a full page load (first visit or refresh) only, not again when the
// visitor comes back to the home page inside the site. Set when the swing starts,
// so React's dev double-run of effects does not skip it.
let played = false;

function announce() {
  played = true;
  const w = window as Window & { __adidaReady?: boolean };
  if (w.__adidaReady) return;
  w.__adidaReady = true;
  window.dispatchEvent(new Event("adida:ready"));
}

export function Intro() {
  const faceRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<SVGLineElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [sweeping, setSweeping] = useState(false);

  useEffect(() => {
    if (played || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      announce();
      setGone(true);
      return;
    }
    const born = performance.now();
    let loaded = false, raf = 0;
    let release = 0; // when the wind-up starts

    // real progress: fonts + page + the 3D scene, never longer than MAX_LOAD
    let steps = 0;
    const need = 3;
    const step = () => {
      if (++steps >= need) loaded = true;
    };
    document.fonts.ready.then(step);
    if (document.readyState === "complete") step();
    else window.addEventListener("load", step, { once: true });
    const w0 = window as Window & { __adidaScene?: boolean };
    if (w0.__adidaScene) step();
    else window.addEventListener("adida:scene", step, { once: true });

    const frame = (now: number) => {
      const root = rootRef.current, face = faceRef.current, cord = cordRef.current, tag = tagRef.current;
      if (!root || !face || !cord || !tag) return;
      const w = root.clientWidth, h = root.clientHeight;
      const py = -0.9 * h;
      const p: Pt = [w / 2, py];
      const L = REST_Y * h - py;
      // the angle at which the whole cord, and the tag on it, is past the side edge
      const edge = Math.atan((w / 2 + 40) / -py);
      const tagW = Math.max(120, Math.min(200, w * 0.16, h * 0.2));
      const reach = Math.asin(Math.min(0.99, (w / 2 + tagW) / L));
      const aMax = Math.max(edge, reach) * 1.04;

      const age = (now - born) / 1000;
      if (!release && ((loaded && age > MIN_LOAD) || age > MAX_LOAD)) release = now;
      const t = release ? (now - release) / 1000 : 0;

      let a: number, wipe = false;
      if (!release) {
        a = 0.035 * Math.sin(age * 3.4); // waiting: a small sway, like it was just hung
      } else if (t < WIND) {
        const u = t / WIND;
        a = 0.035 * Math.sin(age * 3.4) * (1 - u) + aMax * Math.sin((u * Math.PI) / 2); // rises, slowing at the top
      } else {
        const u = Math.min(1, (t - WIND) / SWEEP);
        a = aMax * Math.cos(u * Math.PI); // one real pendulum half-swing, fastest in the middle
        wipe = true;
        if (u >= 1) {
          setGone(true);
          return;
        }
      }

      if (wipe) {
        if (!root.dataset.sweep) {
          root.dataset.sweep = "1";
          setSweeping(true);
          announce();
        }
        // the curtain keeps only what is left of the cord
        const poly = rightOfLine(p, a + Math.PI, w, h);
        face.style.clipPath = poly.length ? "polygon(" + poly.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(",") + ")" : "polygon(0 0,0 0,0 0)";
      }

      const tx = p[0] + L * Math.sin(a), ty = p[1] + L * Math.cos(a);
      cord.setAttribute("x1", p[0].toFixed(1));
      cord.setAttribute("y1", p[1].toFixed(1));
      cord.setAttribute("x2", tx.toFixed(1));
      cord.setAttribute("y2", ty.toFixed(1));
      tag.style.width = `${tagW}px`;
      tag.style.transform = `translate(${(tx - tagW / 2).toFixed(1)}px, ${(ty - tagW * 0.09).toFixed(1)}px) rotate(${(-a * 1.08).toFixed(4)}rad)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;
  const skip = () => {
    announce();
    setGone(true);
  };
  return (
    <div ref={rootRef} className={`intro ${sweeping ? "is-sweeping" : ""}`} role="status" aria-label="Adida נפתח">
      <div ref={faceRef} className="intro-face aurora-lav" />
      <svg className="intro-cord" aria-hidden="true">
        <line ref={cordRef} stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" />
      </svg>
      <div ref={tagRef} className="intro-tag" aria-hidden="true">
        <span className="intro-eyelet" />
        <Logo color className="intro-logo" />
      </div>
      <button type="button" className="intro-skip" onClick={skip}>
        דלגו
      </button>
    </div>
  );
}
