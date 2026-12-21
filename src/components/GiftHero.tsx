"use client";
// Hero, round 7 (Liz, 17.12, after the Marevo reference): the 3D gift box stands
// inside the giant headline, with a generated ribbon swirl between the letters and
// the box. The hero changes by occasion (birth, teacher, friend, new home): the glow,
// the line above "תאומה." and the item photos around the box change together, like
// Marevo's device carousel, but with tabs and a slow auto-advance (no scroll pin).
// Drag an item onto the box, or tap / press Enter on it: the lid lifts, takes it in,
// and confetti pops out. All in = a big burst, then they float back.
// The name typed below prints on the box lid and stays in this browser only.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { WaIcon } from "./Logo";
// realistic item photos generated in Magnific (round 8), stand-ins until Adi's own photos
type BabyKind = "onesie" | "pacifier" | "tetra" | "mask" | "cup" | "leopard" | "bottle" | "tote" | "candle" | "shirt" | "board" | "apron";
import { Confetti, type BurstDetail } from "./Confetti";
import { fmtDate, LAUNCH_END, saleOn, waLink } from "@/lib/site";
import type { HeroScene } from "@/three/heroScene";

const KEY = "adida-name";
const DEFAULT = "נועה";
// occasions and items from content.md (Adi's real catalogue). Generated photos of the
// item types, not Adi's own products: her real photos replace them before launch.
type Item = { id: BabyKind; label: string };
const OCCASIONS: { id: string; chip: string; line: string; items: Item[] }[] = [
  { id: "birth", chip: "לידה", line: "מתנה ליולדת שאין לה", items: [
    { id: "onesie", label: "בגד הגוף" }, { id: "pacifier", label: "המוצץ" }, { id: "tetra", label: "הטטרה" }, { id: "mask", label: "מסכת השינה" } ] },
  { id: "teacher", chip: "גננת", line: "מתנה לגננת שאין לה", items: [
    { id: "cup", label: "הכוס לגננת" }, { id: "bottle", label: "הבקבוק" }, { id: "tote", label: "תיק הבד" }, { id: "candle", label: "צנצנת הנר" } ] },
  { id: "friend", chip: "חברה", line: "מתנה לחברה שאין לה", items: [
    { id: "leopard", label: "כוס הנמר" }, { id: "mask", label: "מסכת השינה" }, { id: "shirt", label: "חולצת יום ההולדת" }, { id: "tote", label: "תיק הבד" } ] },
  { id: "home", chip: "בית חדש", line: "מתנה לבית שאין לה", items: [
    { id: "board", label: "קרש החיתוך" }, { id: "apron", label: "הסינר" }, { id: "candle", label: "צנצנת הנר" }, { id: "cup", label: "הכוס" } ] },
];
const AUTO_MS = 7000;
const RIBBON = "/img/ribbon-rose.webp"; // handmade paper spiral (Liz chose paper, 20.12), redone in cream and rose for round 8

type Drag = { i: number; id: number; x0: number; y0: number; dx: number; dy: number; moved: number };

export function GiftHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HeroScene | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const ornRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragRef = useRef<Drag | null>(null);
  const reduceRef = useRef(false);
  const [name, setName] = useState(DEFAULT);
  const [ready, setReady] = useState(false);
  const [built, setBuilt] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [sale, setSale] = useState(false);
  const [occ, setOcc] = useState(0);
  const [auto, setAuto] = useState(true);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const ORNAMENTS = OCCASIONS[occ].items;
  const [inBox, setInBox] = useState(() => [false, false, false, false]);
  const [flying, setFlying] = useState<number | null>(null);
  const [hot, setHot] = useState(false);
  const [say, setSay] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) setName(saved);
    setSale(saleOn());
    reduceRef.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceRef.current) setAuto(false);
    // the name can also be changed in the "on every gift" stage further down
    const onExt = (e: Event) => {
      const v = (e as CustomEvent<string>).detail;
      setName(v);
      sceneRef.current?.setName(v);
    };
    window.addEventListener("adida:name", onExt);
    return () => window.removeEventListener("adida:name", onExt);
  }, []);

  // slow auto-advance between occasions; any touch of the hero stops it for good
  useEffect(() => {
    if (!auto || !built) return;
    const t = setTimeout(() => go((occ + 1) % OCCASIONS.length), AUTO_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, built, occ]);

  // the ribbon drifts against the cursor: depth between the letters and the box
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * -26;
      ty = (e.clientY / innerHeight - 0.5) * -16;
    };
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      if (ribbonRef.current) ribbonRef.current.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // build the 3D scene once the display font is in (the name texture needs it)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    const display = getComputedStyle(document.documentElement).getPropertyValue("--font-ribua").trim() || "sans-serif";
    const sceneUp = () => {
      (window as Window & { __adidaScene?: boolean }).__adidaScene = true;
      window.dispatchEvent(new Event("adida:scene"));
    };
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
      sceneUp();
    })();
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // the lid lifts as the hero scrolls away
  useEffect(() => {
    const onScroll = () => {
      const sec = sectionRef.current, s = sceneRef.current;
      if (!sec || !s) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom > 0) s.setScroll(Math.min(Math.max(-r.top / r.height, 0), 1));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number, byUser = false) => {
    if (flying !== null) return;
    if (byUser) {
      setAuto(false);
      setSay(`מתנות ל${OCCASIONS[i].chip}`);
    }
    setOcc(i);
    setInBox([false, false, false, false]);
    sceneRef.current?.bump();
  };

  const onName = (v: string) => {
    setName(v);
    localStorage.setItem(KEY, v);
    sceneRef.current?.setName(v);
    sceneRef.current?.bump();
    window.dispatchEvent(new CustomEvent("adida:name", { detail: v }));
  };

  // ── ornaments ──
  const overBox = (el: HTMLElement) => {
    const s = sceneRef.current;
    if (!s) return false;
    const r = el.getBoundingClientRect(), b = s.boxRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, pad = 24;
    return cx > b.left - pad && cx < b.right + pad && cy > b.top - pad * 2 && cy < b.bottom + pad;
  };

  const putIn = (i: number, dx = 0, dy = 0) => {
    const el = ornRefs.current[i], s = sceneRef.current;
    if (!el || inBox[i] || flying !== null) return;
    const done = () => {
      setFlying(null);
      setInBox((prev) => {
        const next = prev.slice();
        next[i] = true;
        const count = next.filter(Boolean).length;
        if (count === ORNAMENTS.length) {
          setSay(`גם ${ORNAMENTS[i].label} בפנים. הכול בקופסה, המתנה מוכנה!`);
          // they float back after a while, so it can be played again
          setTimeout(() => setInBox([false, false, false, false]), 3800);
        } else {
          setSay(`${ORNAMENTS[i].label} בקופסה. עוד ${ORNAMENTS.length - count}.`);
        }
        return next;
      });
    };
    if (!s || reduceRef.current) {
      el.style.translate = "";
      return done();
    }
    const left = inBox.filter(Boolean).length + 1 === ORNAMENTS.length;
    const r = el.getBoundingClientRect();
    const baseX = r.left + r.width / 2 - dx, baseY = r.top + r.height / 2 - dy;
    const m = s.mouthScreen();
    const tx = m.x - baseX, ty = m.y - baseY;
    const midX = (dx + tx) / 2, midY = Math.min(dy, ty) - 80; // a little hop up before it drops in
    setFlying(i);
    s.gulp();
    el.style.translate = "";
    const anim = el.animate(
      [
        { translate: `${dx}px ${dy}px`, scale: 1, opacity: 1 },
        { translate: `${midX}px ${midY}px`, scale: 0.85, opacity: 1, offset: 0.45 },
        { translate: `${tx}px ${ty}px`, scale: 0.2, opacity: 0 },
      ],
      { duration: 640, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" },
    );
    setTimeout(() => window.dispatchEvent(new CustomEvent<BurstDetail>("adida:burst", { detail: { x: m.x, y: m.y, big: left } })), 680);
    anim.onfinish = () => {
      anim.cancel();
      done();
    };
  };

  const onDown = (i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (inBox[i] || flying !== null) return;
    setAuto(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: 0 };
    e.currentTarget.classList.add("is-drag");
  };
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.x0;
    d.dy = e.clientY - d.y0;
    d.moved = Math.max(d.moved, Math.hypot(d.dx, d.dy));
    e.currentTarget.style.translate = `${d.dx}px ${d.dy}px`;
    setHot(overBox(e.currentTarget));
  };
  const onUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    const el = e.currentTarget;
    el.classList.remove("is-drag");
    setHot(false);
    if (d.moved < 6 || overBox(el)) return putIn(d.i, d.dx, d.dy);
    // missed: it springs back to where it floated
    el.classList.add("is-back");
    el.style.translate = "";
    setTimeout(() => el.classList.remove("is-back"), 520);
  };

  const count = inBox.filter(Boolean).length;

  return (
    <section ref={sectionRef} className={`gh-hero aurora-pink ${built ? "is-built" : ""} ${hot ? "is-hot" : ""}`} aria-labelledby="hero-title">
      <h1 id="hero-title" className="gh-title">
        <span className="gh-t1" key={OCCASIONS[occ].id} aria-live="off">{OCCASIONS[occ].line}</span>
        <span className="gh-t2">תאומה.</span>
        <span className="sr-only"> מתנות אישיות בעבודת יד, עם השם שלה.</span>
      </h1>

      {OCCASIONS.map((o, i) => (
        <div key={o.id} className={`gh-aur aur-${o.id} ${i === occ ? "is-on" : ""}`} aria-hidden="true" />
      ))}

      <div ref={ribbonRef} className="gh-ribbon" aria-hidden="true">
        <Image src={RIBBON} alt="" width={178} height={900} priority sizes="180px" />
      </div>

      <canvas ref={canvasRef} className={`gh-canvas ${ready ? "is-ready" : ""}`} aria-hidden="true" />
      {fallback && <div className="gh-fallback" aria-hidden="true" />}

      <Confetti className="gh-confetti" />

      <p className="gh-note" aria-hidden="true" data-on={built && count < ORNAMENTS.length ? "1" : "0"}>
        מה שמים בפנים?
        <br />
        גררו לקופסה
        <svg viewBox="0 0 120 70" className="gh-note-arrow">
          <path d="M6 8 C 40 6, 80 20, 104 56" />
          <path d="M92 52 L104 58 L106 44" />
        </svg>
      </p>

      <ul className="gh-orns" aria-label="דברים לשים בקופסה">
        {ORNAMENTS.map((o, i) => (
          <li key={`${OCCASIONS[occ].id}-${o.id}`} className={`gh-orn-slot slot-${i}`}>
            <button
              ref={(el) => {
                ornRefs.current[i] = el;
              }}
              type="button"
              className={`gh-orn ${inBox[i] ? "is-in" : ""} ${flying === i ? "is-flying" : ""}`}
              aria-label={`להכניס את ${o.label} לקופסה`}
              disabled={inBox[i]}
              onPointerDown={onDown(i)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  putIn(i);
                }
              }}
            >
              <Image src={`/img/items/${o.id}.webp`} alt="" width={260} height={260} sizes="130px" className="gh-orn-mark" draggable={false} />
            </button>
          </li>
        ))}
      </ul>

      <div className="gh-foot">
        <label className="sw-field gh-field">
          <span className="sw-field-label">מה לכתוב על המתנה?</span>
          <input className="sw-input" maxLength={16} value={name} onFocus={() => setAuto(false)} onChange={(e) => onName(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
        <div className="gh-rail" role="group" aria-label="מתנות לפי אירוע">
          {OCCASIONS.map((o, i) => (
            <button key={o.id} type="button" className={`gh-chip ${i === occ ? "is-on" : ""}`} aria-pressed={i === occ} onClick={() => go(i, true)}>
              {o.chip}
              {i === occ && auto && <span className="gh-chip-timer" aria-hidden="true" />}
            </button>
          ))}
          <button type="button" className="gh-pause" onClick={() => setAuto((a) => !a)} aria-label={auto ? "לעצור את ההחלפה האוטומטית" : "להפעיל החלפה אוטומטית"}>
            {auto ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
            )}
          </button>
        </div>
        <div className="gh-act">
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
      </div>

      <p className="sr-only" aria-live="polite">{say}</p>
    </section>
  );
}
