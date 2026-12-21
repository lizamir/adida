"use client";
// Hero, round 5 (Liz, 17.12): a gift tag hangs on a cord from a pivot above the
// screen. The cord is a wipe line between two faces of the hero: pink (the question)
// and lavender (the answer). Each swing flips the page under the cord, and a face
// loads its next line only while it is fully hidden, so copy never pops.
// The tag carries the name typed below it. Drag, fling or tap the tag; arrow keys
// when it has focus. Idle, a gentle pump keeps it swinging just past the headline.
// Physics adapted from the PendulumWipeHero component Liz sent (see lib/pendulum.ts).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { WaIcon } from "./Logo";
import { fmtDate, LAUNCH_END, saleOn, waLink } from "@/lib/site";
import { angleFrom, dropIn, hiddenSide, pumpTorque, rightOfLine, spanOf, stepSwing, SWING, type Pt, type Swing } from "@/lib/pendulum";

const KEY = "adida-name";
const DEFAULT = "נועה";
const QUESTIONS = ["מה קונים\nלה?", "שוב משהו\nגנרי?", "יש לה\nכבר הכול?"];
const ANSWERS = ["משהו עם\nהשם שלה.", "בעבודת\nיד.", "אין לה\nתאומה."];
const HEAD_Y = 0.4; // headline centre, share of hero height
const REST_Y = 0.55; // where the tag's eyelet rests

type Fit = { q: number[]; a: number[]; w: number; h: number };
const lines = (s: string) => s.split("\n");

export function SwingHero() {
  const rootRef = useRef<HTMLElement>(null);
  const faceRRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<SVGLineElement>(null);
  const cordHiRef = useRef<SVGLineElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLButtonElement>(null);

  const [faces, setFaces] = useState({ L: 0, R: 0 });
  const [fit, setFit] = useState<Fit | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [name, setName] = useState(DEFAULT);
  const [sale, setSale] = useState(false);

  const live = useRef({
    s: { a1: -0.5, w1: 0, a2: -0.5, w2: 0 } as Swing,
    faces: { L: 0, R: 0 },
    armed: { L: false, R: false },
    w: 0,
    h: 0,
    fit: null as Fit | null,
    drag: null as null | { id: number; to: number; hist: [number, number][]; moved: number; x0: number; y0: number },
    lastUser: -1e9,
    t0: Infinity, // set when the loader leaves, so the drop is seen
    reduced: false,
  });

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) setName(saved);
    setSale(saleOn());
  }, []);

  // pivot far above the top centre; the cord long enough to feel heavy
  const geo = useCallback((w: number, h: number, reduced: boolean) => {
    const base = Math.max(0.72 * h, Math.min(1.9 * h, 1.25 * w));
    const g = Math.max(16, Math.min(48, w * 0.034));
    const px = reduced ? g * 0.5 : w / 2;
    const py = Math.min(REST_Y * h - base, -(w / 2) / Math.tan(0.72));
    const L = REST_Y * h - py;
    const tag = Math.max(78, Math.min(124, h * 0.13, w * 0.2));
    return { L, p: [px, py] as Pt, tag };
  }, []);

  // size each headline to its own text, once Ribua is in
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let alive = true;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-ribua").trim() || "sans-serif";
    const measure = () => {
      const r = el.getBoundingClientRect();
      const w = r.width, h = r.height;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = `900 100px ${family}`;
      const g = Math.max(16, Math.min(48, w * 0.034));
      const avail = w - 2 * g;
      const sizeOf = (t: string) => {
        const ls = lines(t);
        let widest = 0;
        for (const l of ls) widest = Math.max(widest, ctx.measureText(l).width);
        const s = Math.max(30, Math.min((avail / widest) * 100, w * 0.15, (h * 0.34) / (ls.length * 0.88)));
        return { s, w: (widest * s) / 100, h: ls.length * 0.9 * s };
      };
      const q = QUESTIONS.map(sizeOf), a = ANSWERS.map(sizeOf), all = q.concat(a);
      const out: Fit = { q: q.map((x) => x.s), a: a.map((x) => x.s), w: Math.max(...all.map((x) => x.w)), h: Math.max(...all.map((x) => x.h)) };
      if (!alive) return;
      Object.assign(live.current, { fit: out, w, h });
      setFit(out);
      setSize({ w, h });
    };
    measure();
    document.fonts.load(`900 100px ${family}`, "מתנה").then(measure).catch(() => {});
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, []);

  // start the drop when the loader leaves
  useEffect(() => {
    const go = () => {
      if (live.current.t0 === Infinity) live.current.t0 = performance.now();
    };
    if ((window as Window & { __adidaReady?: boolean }).__adidaReady) go();
    window.addEventListener("adida:ready", go);
    const t = setTimeout(go, 2500);
    return () => {
      window.removeEventListener("adida:ready", go);
      clearTimeout(t);
    };
  }, []);

  // the loop
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const st = live.current;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    st.reduced = mq.matches;
    if (st.reduced) st.s = { a1: 0, w1: 0, a2: 0, w2: 0 };
    let raf = 0, last = performance.now(), acc = 0, visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e ? e.isIntersecting : true));
    io.observe(el);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dtw = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h, fit: f } = st;
      if (!w || !h || !f || !visible) return;
      const { L, p, tag: ts } = geo(w, h, st.reduced);
      const s = st.s;
      const t = Math.max(0, (now - st.t0) / 1000);

      // pump just past the headline zone while nobody touches it
      const cx = w / 2, cy = h * HEAD_Y;
      const zone = spanOf(p, cx - f.w / 2, cy - f.h / 2, cx + f.w / 2, cy + f.h / 2);
      const copyAmp = Math.max(-zone[0], zone[1]) + 0.06;
      const idle = now - st.lastUser > 3200 && !st.drag;
      const torque = !st.reduced && !st.drag && idle && t > 1.6 ? pumpTorque(s, Math.min(1.05, copyAmp + 0.03)) : 0;

      if (!st.reduced) {
        acc += dtw;
        let steps = 0;
        while (acc >= SWING.dt && steps < 40) {
          stepSwing(s, torque, st.drag ? st.drag.to : null);
          acc -= SWING.dt;
          steps++;
        }
        if (steps >= 40) acc = 0;
      }

      // a face takes its next line only while it is hidden over the whole zone
      const a = s.a1;
      const hid = hiddenSide(a, zone);
      let changed = false;
      if (hid === "L") {
        if (st.armed.L) {
          st.faces = { L: (st.faces.L + 1) % ANSWERS.length, R: st.faces.R };
          st.armed.L = false;
          changed = true;
        }
      } else st.armed.L = true;
      if (hid === "R") {
        if (st.armed.R) {
          st.faces = { L: st.faces.L, R: (st.faces.R + 1) % QUESTIONS.length };
          st.armed.R = false;
          changed = true;
        }
      } else st.armed.R = true;
      if (changed) setFaces({ ...st.faces });

      // draw
      const rl = L * (st.reduced ? 1 : dropIn(t));
      const rx = p[0] + rl * Math.sin(a), ry = p[1] + rl * Math.cos(a);
      const poly = rightOfLine(p, a, w, h);
      if (faceRRef.current)
        faceRRef.current.style.clipPath = poly.length ? "polygon(" + poly.map((q) => `${q[0].toFixed(2)}px ${q[1].toFixed(2)}px`).join(",") + ")" : "polygon(0 0,0 0,0 0)";
      if (shadeRef.current) {
        shadeRef.current.style.height = `${(L + h * 2).toFixed(0)}px`;
        shadeRef.current.style.transform = `translate(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px) rotate(${(-a).toFixed(5)}rad) translateX(-100%)`;
      }
      const hx = -0.8 * Math.cos(a), hy = 0.8 * Math.sin(a);
      for (const [ln, dx, dy] of [[cordRef.current, 0, 0], [cordHiRef.current, hx, hy]] as [SVGLineElement | null, number, number][]) {
        if (!ln) continue;
        ln.setAttribute("x1", (p[0] + dx).toFixed(2));
        ln.setAttribute("y1", (p[1] + dy).toFixed(2));
        ln.setAttribute("x2", (rx + dx).toFixed(2));
        ln.setAttribute("y2", (ry + dy).toFixed(2));
      }
      if (boxRef.current && tagRef.current) {
        boxRef.current.style.transform = `translate(${(rx - ts / 2).toFixed(2)}px,${(ry - ts * 0.06).toFixed(2)}px)`;
        tagRef.current.style.transform = `rotate(${(-s.a2).toFixed(5)}rad)`;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [geo]);

  // input
  const local = (e: { clientX: number; clientY: number }): Pt => {
    const r = rootRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const kick = (dir: number, amount: number) => {
    const st = live.current;
    if (st.reduced) return;
    st.s.w1 += dir * amount;
    st.lastUser = performance.now();
  };
  const tugDir = () => {
    const s = live.current.s;
    return s.w1 !== 0 ? Math.sign(s.w1) : -Math.sign(s.a1 || 1);
  };
  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    if (!st.w || st.reduced) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { p } = geo(st.w, st.h, st.reduced);
    const q = local(e);
    const a = angleFrom(p, q);
    st.drag = { id: e.pointerId, to: a, hist: [[performance.now(), a]], moved: 0, x0: q[0], y0: q[1] };
    st.lastUser = performance.now();
  };
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current, d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    const { p } = geo(st.w, st.h, st.reduced);
    const q = local(e);
    d.to = Math.max(-1.2, Math.min(1.2, angleFrom(p, q)));
    d.moved = Math.max(d.moved, Math.hypot(q[0] - d.x0, q[1] - d.y0));
    const now = performance.now();
    d.hist.push([now, d.to]);
    while (d.hist.length > 2 && now - d.hist[0][0] > 90) d.hist.shift();
    st.lastUser = now;
  };
  const onUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current, d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    st.drag = null;
    st.lastUser = performance.now();
    if (d.moved < 6) return kick(tugDir(), 0.75);
    const h0 = d.hist[0], h1 = d.hist[d.hist.length - 1];
    const dt = (h1[0] - h0[0]) / 1000;
    if (dt > 0.008) st.s.w1 = Math.max(-3.2, Math.min(3.2, (h1[1] - h0[1]) / dt));
  };
  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      kick(e.key === "ArrowLeft" ? -1 : 1, 0.6);
    }
  };
  const onName = (v: string) => {
    setName(v);
    localStorage.setItem(KEY, v);
    kick(tugDir(), 0.12); // the tag answers every letter with a small nudge
    window.dispatchEvent(new CustomEvent("adida:name", { detail: v }));
  };

  const { tag: tagW } = geo(size.w || 1440, size.h || 900, false);
  const shown = name.trim() || "השם שלה";
  const nameSize = Math.min(tagW * 0.26, (tagW * 1.5) / Math.max(4, shown.length));

  const face = (side: "L" | "R") => {
    const answer = side === "L";
    const list = answer ? ANSWERS : QUESTIONS;
    const idx = faces[side] % list.length;
    const fs = fit ? (answer ? fit.a : fit.q)[idx] : 0;
    return (
      <div ref={answer ? undefined : faceRRef} className={`sw-face ${answer ? "sw-answer" : "sw-question"}`} aria-hidden="true">
        <p className="sw-head" style={{ fontSize: fs ? `${fs.toFixed(2)}px` : "12vw", visibility: fit ? "visible" : "hidden", top: `${HEAD_Y * 100}%` }}>
          {lines(list[idx]).map((l, i) => (
            <span key={`${idx}-${i}`} className="sw-line" style={{ animationDelay: `${(0.2 + i * 0.09).toFixed(2)}s` }}>
              {l}
            </span>
          ))}
        </p>
      </div>
    );
  };

  return (
    <section ref={rootRef} className="sw-hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="sr-only">Adida: מתנות אישיות בעבודת יד, עם השם שלה. אין לה תאומה.</h1>
      {face("L")}
      <div ref={shadeRef} className="sw-shade" aria-hidden="true" />
      {face("R")}

      <svg className="sw-cord" aria-hidden="true">
        <line ref={cordRef} stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" />
        <line ref={cordHiRef} stroke="rgba(255,255,255,.45)" strokeWidth={0.8} strokeLinecap="round" />
      </svg>
      <div ref={boxRef} className="sw-tagbox" style={{ width: tagW, height: tagW * 1.42 }}>
        <button
          ref={tagRef}
          type="button"
          className="sw-tag"
          aria-label={`תווית עם השם ${shown}. גררו או לחצו כדי לנדנד`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          style={{ width: tagW, height: tagW * 1.42 }}
        >
          <span className="sw-eyelet" aria-hidden="true" />
          <span className="sw-tag-name" style={{ fontSize: nameSize }}>{shown}</span>
          <span className="sw-tag-brand" aria-hidden="true">ADIDA</span>
        </button>
      </div>

      <div className="sw-foot">
        <label className="sw-field">
          <span className="sw-field-label">מה לכתוב על התווית?</span>
          <input className="sw-input" maxLength={16} value={name} onChange={(e) => onName(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
        <div className="sw-ctas">
          <a className="btn btn-primary" href="#for-who">מצאו מתנה</a>
          <a className="btn btn-ghost" href={waLink("היי עדי, הגעתי מהאתר של Adida ואשמח לעזרה במתנה 🎁")} target="_blank" rel="noopener">
            <WaIcon className="btn-ic" />
            וואטסאפ לעדי
          </a>
        </div>
        <p className="sw-meta tiny">
          {sale && (
            <>
              <strong>30% הנחת השקה</strong> עד {fmtDate(LAUNCH_END)} ·{" "}
            </>
          )}
          מתנות עם שם, בעבודת יד · השם נשמר רק אצלכם
        </p>
      </div>
    </section>
  );
}
