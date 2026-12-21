"use client";
// Chapters after the shop (round 8, calm boutique line):
// - Proof: Adi's real phone photos of delivered gifts, printed and pinned on a linen board.
//   They can be dragged around (a small play moment); nothing depends on dragging.
// - How: four steps on one thread, numbered with the gift tag; the thread draws in once.
// - Reveal: fades sections in once as they arrive. Off with reduced motion.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DELIVERED } from "@/lib/catalog";

export function Reveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (list) => list.forEach((x) => x.isIntersecting && (x.target.classList.add("in"), io.unobserve(x.target))),
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return null;
}

// where each print lands on the board (percent of the board) and its tilt
const SPOTS = [
  { x: 2, y: 8, r: -5 },
  { x: 20, y: 30, r: 4 },
  { x: 35, y: 4, r: -2 },
  { x: 50, y: 34, r: 3 },
  { x: 64, y: 6, r: -4 },
  { x: 80, y: 28, r: 5 },
  { x: 12, y: 58, r: 2 },
];

export function Proof() {
  const board = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(-1);
  const drag = useRef<{ el: HTMLElement; x0: number; y0: number; dx: number; dy: number } | null>(null);

  const down = (k: number) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const [dx, dy] = (el.style.translate || "0px 0px").split(" ").map((v) => parseFloat(v) || 0);
    drag.current = { el, x0: e.clientX, y0: e.clientY, dx, dy };
    el.setPointerCapture(e.pointerId);
    setTop(k);
  };
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    d.el.style.translate = `${d.dx + e.clientX - d.x0}px ${d.dy + e.clientY - d.y0}px`;
  };
  const up = () => (drag.current = null);

  return (
    <section id="proof" className="sec proof" aria-labelledby="proof-title">
      <div className="wrap proof-head">
        <p className="eyebrow">צילומים אמיתיים</p>
        <h2 id="proof-title" className="sec-title">ככה זה נראה אצל מי שקיבלו.</h2>
        <p className="sec-sub">מתנות שעדי הכינה ומסרה, כמו שצולמו בטלפון. אפשר להזיז את התמונות.</p>
      </div>
      <div ref={board} className="proof-board" data-reveal>
        {DELIVERED.map((p, k) => {
          const s = SPOTS[k % SPOTS.length];
          return (
            <figure
              key={p.src}
              className={`print ${p.w > p.h ? "is-wide" : ""}`}
              style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg`, zIndex: top === k ? 9 : k + 1 }}
              onPointerDown={down(k)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
            >
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 760px) 46vw, 20vw" draggable={false} />
            </figure>
          );
        })}
      </div>
    </section>
  );
}

const STEPS = [
  { t: "מעצבים באתר", d: "בוחרים מתנה, כותבים כיתוב ורואים הדמיה." },
  { t: "שולחים לעדי", d: "לחיצה אחת, וכל הבחירות מגיעות אליה בוואטסאפ." },
  { t: "מאשרים הדמיה", d: "עדי שולחת הדמיה סופית, ומכינה רק אחרי האישור שלכם." },
  { t: "מקבלים", d: "תוך עד שבוע, בדואר ישראל (20 ₪) או באיסוף מחריש." },
];

export function How() {
  return (
    <section id="how" className="sec how" aria-labelledby="how-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">איך מזמינים</p>
          <h2 id="how-title" className="sec-title">ארבעה צעדים, עד שבוע.</h2>
        </div>
        <div className="how-track" data-reveal>
          <svg className="how-thread" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 30 C 120 -10, 200 70, 333 30 S 540 -10, 666 30 S 880 70, 1000 30" />
          </svg>
          <ol className="how-steps">
            {STEPS.map((s, k) => (
              <li key={s.t} style={{ transitionDelay: `${0.25 + k * 0.18}s` }}>
                <span className="tag how-tag" aria-hidden="true">{k + 1}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
        <p className="how-pay">משלמים בביט או בפייבוקס, ישירות לעדי.</p>
      </div>
    </section>
  );
}
