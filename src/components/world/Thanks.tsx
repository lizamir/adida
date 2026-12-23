"use client";
// What people wrote to Adi: handwritten gift tags on a satin ribbon. The scroll pulls the ribbon, and the tags swing.
import { useEffect, useRef } from "react";
import { useScrub } from "./useScrub";

// Real WhatsApp messages to Adi (Liz sent the screenshots, 22.12), in the writers' own words, lines and emoji.
// No names: where a message named a person, that part was left out. Never add a message that nobody wrote.
const NOTES: { hand: "soft" | "happy"; lines: string[] }[] = [
  { hand: "happy", lines: ["יצא מהמם ממש", "ממש שמחה והחברות כולן התלהבו מהמדבקות ומהתמונות שלה והכל.. תודה!!"] },
  { hand: "soft", lines: ["רק עכשיו ראיתי את המדבקה עם המיתוג שלך עדידה 🥰", "והוצאתי את הכיסוי שמרגיש כל כך רך ונעים 🤗", "תודה רבה!!🙏🏻"] },
  { hand: "happy", lines: ["עדי תקשיבי את אלופה כמה אנרגיה גאה בך"] },
  { hand: "soft", lines: ["איזה מדהימה את שאת זוכרת אותנו וחושבת עלינו"] },
  { hand: "happy", lines: ["תחלקי קצת חחחחחח שיהיה לי גם אנרגיה כזו של כיף"] },
];
const REST = [1.6, -1.1, 1.3, -1.7, 1.2];

export function Thanks() {
  const box = useRef<HTMLElement>(null), view = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), wake = useRef(() => {});
  const swing = useRef({ x: -1, v: 0, tags: REST.map(() => ({ a: 0, w: 0 })) });
  const drag = useRef({ on: false, x: 0 });
  useScrub(box, ({ g, dt, H }) => {
    const s = swing.current, x = g * Math.max(0, box.current!.offsetHeight - H);
    const v = s.x < 0 ? 0 : (x - s.x) / dt;
    const pull = Math.max(-9000, Math.min(9000, (v - s.v) / dt)); // the tags feel the change of speed
    s.x = x;
    s.v = v;
    view.current!.style.setProperty("--x", `${x.toFixed(1)}px`);
    let alive = false;
    s.tags.forEach((t, i) => {
      t.w += (pull * 0.045 - t.a * (30 + i * 3) - t.w * 2.6) * dt;
      t.a = Math.max(-16, Math.min(16, t.a + t.w * dt));
      if (Math.abs(t.a) + Math.abs(t.w) > 0.06) alive = true;
      else t.a = t.w = 0;
      (list.current!.children[i] as HTMLElement).style.setProperty("--sw", `${t.a.toFixed(2)}deg`);
    });
    return alive;
  }, 0, wake);

  // each note is written when it first comes into view
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tags = [...list.current!.children];
    const io = new IntersectionObserver((seen) => seen.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-written");
      io.unobserve(e.target);
    }), { threshold: 0.45 });
    tags.forEach((t) => {
      t.classList.add("is-blank");
      io.observe(t);
    });
    return () => io.disconnect();
  }, []);

  // a sideways drag pulls the ribbon too
  const move = (e: React.PointerEvent) => {
    if (!drag.current.on) return;
    scrollBy({ top: e.clientX - drag.current.x, behavior: "instant" });
    drag.current.x = e.clientX;
  };
  return (
    <section id="thanks" ref={box} className="th" style={{ "--n": NOTES.length } as React.CSSProperties} aria-labelledby="th-title">
      <div
        ref={view}
        className="th-view"
        onPointerDown={(e) => { if (!e.button) { drag.current = { on: true, x: e.clientX }; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={move}
        onPointerUp={() => { drag.current.on = false; }}
        onPointerCancel={() => { drag.current.on = false; }}
      >
        <div className="th-row">
          <h2 id="th-title" className="big"><span>קיבלו מתנה.</span> כתבו תודה.</h2>
          <ul ref={list}>
            {NOTES.map((t, i) => {
              let k = 0;
              return (
                <li key={t.lines[0]} style={{ "--rest": `${REST[i]}deg` } as React.CSSProperties}>
                  <i className="th-string" aria-hidden="true" />
                  <blockquote className={`is-${t.hand}${t.lines.length > 1 ? "" : " is-short"}`}>
                    {t.lines.map((l) => (
                      <p key={l}>{l.split(" ").map((w, j) => <span key={j} style={{ "--k": k++ } as React.CSSProperties}>{w} </span>)}</p>
                    ))}
                  </blockquote>
                </li>
              );
            })}
          </ul>
        </div>
        <i className="th-ribbon" aria-hidden="true" />
        <p className="note">הודעות אמיתיות שעדי קיבלה בוואטסאפ, גם מהמשפחה. בלי שמות, וחלקן מקוצרות.</p>
      </div>
    </section>
  );
}
