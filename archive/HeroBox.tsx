"use client";
// Hero: chapter 1 of the story, on black. A gift box assembles itself in the
// middle of the screen, under a giant headline; the name typed on the hanging
// tag prints on the box at once. The name stays in this browser only.
import { useEffect, useRef, useState } from "react";
import { Mark, WaIcon } from "./Logo";
import { Confetti } from "./Confetti";
import { fmtDate, LAUNCH_END, saleOn, waLink } from "@/lib/site";
import type { HeroScene } from "@/three/heroScene";

const KEY = "adida-name";
const DEFAULT = "נועה";

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HeroScene | null>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [name, setName] = useState(DEFAULT);
  const [ready, setReady] = useState(false);
  const [built, setBuilt] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [sale, setSale] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) setName(saved);
    setSale(saleOn());
  }, []);

  // build the 3D scene once the handwriting font is in (the name texture needs it)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    const display = getComputedStyle(document.documentElement).getPropertyValue("--font-ribua").trim() || "sans-serif";
    (async () => {
      try {
        await Promise.race([document.fonts.load(`900 80px ${display}`, "נועה"), new Promise((r) => setTimeout(r, 1200))]);
        const { createHeroScene } = await import("@/three/heroScene");
        if (disposed) return;
        sceneRef.current = createHeroScene(canvas, { font: display, reduce, onReady: () => setReady(true), onBuilt: () => setBuilt(true) });
        sceneRef.current.setName(localStorage.getItem(KEY) ?? DEFAULT);
      } catch {
        setFallback(true);
        setReady(true);
        setBuilt(true);
      }
    })();
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // string from the bow to the tag, and the lid lifting as the hero scrolls away
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const s = sceneRef.current, tag = tagRef.current, rope = ropeRef.current, sec = sectionRef.current;
      if (s && tag && rope && sec) {
        const sr = sec.getBoundingClientRect();
        if (sr.bottom > 0) {
          const bow = s.bowScreen();
          const tr = tag.getBoundingClientRect();
          if (bow) {
            const x1 = bow.x - sr.left, y1 = bow.y - sr.top;
            // the eyelet sits on the tag's pointed (right) end
            const x2 = tr.right - 23 - sr.left, y2 = tr.top + tr.height / 2 - sr.top;
            const mx = (x1 + x2) / 2 + 30, my = Math.max(y1, y2) - 10;
            rope.setAttribute("d", `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`);
          }
          s.setScroll(Math.min(Math.max(-sr.top / sr.height, 0), 1));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onName = (v: string) => {
    setName(v);
    localStorage.setItem(KEY, v);
    sceneRef.current?.setName(v);
    sceneRef.current?.bump();
    window.dispatchEvent(new CustomEvent("adida:name", { detail: v }));
  };

  return (
    <section ref={sectionRef} className={`hero ${built ? "is-built" : ""}`} aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero-title">
        <span className="ht-1">אין לה</span>
        {/* the word gets a "twin" that slides out and fades: there is no twin */}
        <span className="ht-2" data-twin="תאומה.">
          <span className="ht-word">תאומה.</span>
        </span>
      </h1>

      <canvas ref={canvasRef} className={`hero-canvas ${ready ? "is-ready" : ""}`} aria-hidden="true" />
      {fallback && <div className="hero-fallback" aria-hidden="true" />}

      <Confetti className="confetti" />

      {/* left side: a ghosted ribbon bow drawn in one line, and a real piece by Adi */}
      <svg className="ghost-bow" viewBox="0 0 400 300" aria-hidden="true">
        <path d="M200 150 C 150 60, 40 40, 40 120 C 40 190, 140 180, 200 150 C 260 120, 360 110, 360 180 C 360 250, 250 240, 200 150 Z M200 150 C 180 200, 150 250, 120 290 M200 150 C 225 205, 260 250, 300 290" />
      </svg>
      <figure className="polaroid">
        <img src="/img/cup-carmen.jpg" alt="כוס זכוכית עם הדפס נמר ושם בזהב, עבודה של עדי" width={675} height={900} />
        <figcaption>עבודה אמיתית של עדי</figcaption>
      </figure>

      {/* jewels: marks floating around the box */}
      <Mark name="heart" fill="var(--lavender)" className="jewel j-heart" />
      <Mark name="star" fill="var(--blue)" className="jewel j-star" />
      <Mark name="flower" fill="var(--ink)" className="jewel j-flower" />

      {/* round stamp, like a wax seal */}
      <div className="stamp" aria-hidden="true">
        <svg viewBox="0 0 160 160" className="stamp-ring">
          <defs>
            <path id="stamp-c" d="M80 80 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0" />
          </defs>
          <text style={{ direction: "ltr", unicodeBidi: "normal" }}>
            <textPath href="#stamp-c" startOffset="0">בעבודת יד · עם השם שלכם · בעבודת יד · עם השם שלכם ·</textPath>
          </text>
        </svg>
        <span className="stamp-core">
          <strong>1/1</strong>
          <small>אין עוד אחת</small>
        </span>
      </div>

      {/* handwritten note pointing at the tag */}
      <p className="note" aria-hidden="true">
        כתבו כאן שם,
        <br />
        תראו מה קורה
        <svg viewBox="0 0 120 70" className="note-arrow">
          <path d="M6 8 C 40 6, 80 20, 104 56" />
          <path d="M92 52 L104 58 L106 44" />
        </svg>
      </p>

      <div ref={tagRef} className="tag">
        <span className="tag-hole" aria-hidden="true" />
        <label htmlFor="name-in" className="tag-label">מה לכתוב על המתנה?</label>
        <input id="name-in" className="tag-input" maxLength={20} value={name} onChange={(e) => onName(e.target.value)} autoComplete="off" spellCheck={false} />
        <span className="tag-hint">{name.length}/20 · נשמר רק אצלכם</span>
      </div>

      <svg className="rope" aria-hidden="true">
        <path ref={ropeRef} d="" />
      </svg>

      <div className="hero-foot">
        <div className="hero-act">
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#for-who">מצאו מתנה</a>
            <a className="btn btn-ghost" href={waLink("היי עדי, הגעתי מהאתר של Adida ואשמח לעזרה במתנה 🎁")} target="_blank" rel="noopener">
              <WaIcon className="btn-ic" />
              וואטסאפ לעדי
            </a>
          </div>
        </div>
        <p className="hero-meta tiny">
          {sale && (
            <>
              <strong>30% הנחת השקה</strong> עד {fmtDate(LAUNCH_END)}
              <br />
            </>
          )}
          מתנות עם שם, בעבודת יד
        </p>
      </div>

      <p className="sr-only" aria-live="polite">{ready && name ? `השם ${name} מודפס על הקופסה` : ""}</p>
    </section>
  );
}
