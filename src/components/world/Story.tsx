"use client";
// How it works, Adi's story, questions and the footer. Texts: content.md.
import { useEffect, useRef } from "react";
import { GiftPhoto } from "./GiftPhoto";
import { ramp } from "./flight";
import { INSTAGRAM } from "@/lib/site";

/** Writes how far a section has travelled over the screen (0 to 1) into --go. */
function useTravel<T extends HTMLElement>(from = 0.85, to = 0.2) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    let raf = 0, shown = -1, last = 0;
    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), H = innerHeight;
      const goal = ramp(-r.top, -H * from, r.height - H * (1 - to));
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      shown = shown < 0 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 8));
      if (Math.abs(goal - shown) < 0.001) shown = goal;
      el.style.setProperty("--go", shown.toFixed(4));
      if (shown !== goal) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      cancelAnimationFrame(raf);
    };
  }, [from, to]);
  return ref;
}

const STEPS = [
  ["כותבים שם", "בוחרים מתנה, ורואים עליה את השם."],
  ["שולחים לעדי", "לחיצה אחת, והכול מגיע אליה בוואטסאפ."],
  ["מאשרים הדמיה", "עדי מכינה רק אחרי האישור שלכם."],
  ["מקבלים", "תוך עד שבוע, בדואר ישראל (20 ₪) או באיסוף מחריש."],
];
export function Steps() {
  const ref = useTravel<HTMLElement>(0.7, 0.55);
  return (
    <section id="how" ref={ref} className="sp" aria-labelledby="sp-title">
      <h2 id="sp-title" className="big"><span>ארבעה צעדים,</span> עד שבוע.</h2>
      <ol>
        {STEPS.map(([t, s], i) => <li key={t} style={{ "--i": i } as React.CSSProperties}><b aria-hidden="true">{i + 1}</b><h3>{t}</h3><p>{s}</p></li>)}
      </ol>
      <p className="note">משלמים בביט או בפייבוקס, ישירות לעדי.</p>
    </section>
  );
}

const LISTENS = ["למי המתנה?", "מה עובר עליה עכשיו?", "מה יגרום לה לחייך?"];
export function Listen() {
  const ref = useTravel<HTMLElement>(1, 0);
  return (
    <section id="listen" ref={ref} className="ls" aria-labelledby="ls-title">
      <h2 id="ls-title" className="big"><span>מאחורי כל מתנה</span> יש הקשבה.</h2>
      <div className="ls-text">
        <p>Adida נולדה מהאהבה של עדי לאנשים. ביום־יום היא עובדת סוציאלית, ומשם היא יודעת להקשיב: למי המתנה, מה עובר עליה עכשיו, ומה יגרום לה לחייך.</p>
        <p>ואז היא מכינה את המתנה ביד, בחריש. בגלל זה אין שתי מתנות זהות.</p>
        <p className="ls-sign">עדי · אמא לשלושה · מכינה כל מתנה ביד</p>
        <p className="note">הרקמה בתמונה היא הדמיה.</p>
      </div>
      <div className="ls-show">
        <div className="ls-win"><GiftPhoto id="onesie" sizes="(max-width: 760px) 150vw, 80vw" /></div>
        <ul>{LISTENS.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </section>
  );
}

const QA = [
  ["תוך כמה זמן זה מוכן?", "עד שבוע מהאישור של ההדמיה."],
  ["איך זה מגיע?", "בדואר ישראל לכל הארץ, 20 ₪. או איסוף מחריש, בתיאום עם עדי."],
  ["איך משלמים?", "בביט או בפייבוקס, ישירות לעדי."],
  ["אראה את המתנה לפני?", "כן, פעמיים: בהדמיה באתר, ובהדמיה סופית שעדי שולחת לפני שהיא מכינה."],
  ["טעיתי בכיתוב.", "אם עדי עוד לא הכינה, מתקנים בלי עלות. אם כבר הכינה, תקבלו 50% הנחה על ההזמנה הבאה."],
  ["ומה אם הטעות של עדי?", "עדי מכינה מתנה חדשה."],
];
export function Faq() {
  return (
    <section id="faq" className="fq" aria-labelledby="fq-title">
      <h2 id="fq-title" className="big"><span>שאלות</span> ותשובות.</h2>
      <div>
        {QA.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ft">
      <p className="ft-word" aria-hidden="true">ADIDA</p>
      <div>
        <nav aria-label="תחתון"><a href="#gifts">כל המתנות</a><a href="#how">איך מזמינים</a><a href="#bulk">הזמנות גדולות</a><a href="#listen">מי זאת עדי</a><a href="#thanks">מה כתבו לעדי</a><a href="#faq">שאלות</a></nav>
        <address>
          <a href="tel:+972507257190"><span dir="ltr">050‑7257190</span></a>
          <a href="mailto:Adistrasler@gmail.com">Adistrasler@gmail.com</a>
          <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener"><span dir="ltr">@{INSTAGRAM}</span></a>
        </address>
        <p>איסוף מחריש בתיאום · משלוח לכל הארץ<br />© Adida 2026</p>
      </div>
    </footer>
  );
}
