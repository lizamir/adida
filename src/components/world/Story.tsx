"use client";
// How it works, big orders, Adi's story, questions, and the gift closing again. Texts: content.md.
import { useEffect, useRef } from "react";
import { GiftPhoto } from "./GiftPhoto";
import { Wa, Wrap } from "./bits";
import { ramp, smooth } from "./flight";
import { boxMessage, giftMessage, useGift } from "@/lib/personal";
import { giftOf } from "@/lib/catalog";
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

const NAMES = ["מאיה", "יובל", "שירה", "איתי", "תמר", "דניאל", "רוני", "אורי", "הילה", "נעם"];
export function Crowd() {
  const ref = useTravel<HTMLElement>(1, 0);
  return (
    <section id="bulk" ref={ref} className="cr" aria-labelledby="cr-title">
      <h2 id="cr-title" className="big"><span>לכל הגן.</span> לכל הצוות.</h2>
      <div className="cr-line" aria-hidden="true">{NAMES.map((n) => <div key={n}><GiftPhoto id="cup" name={n} font="soft" sizes="(max-width: 760px) 40vw, 14vw" /></div>)}</div>
      <div className="cr-text">
        <p>כוסות, בקבוקים, תיקים וסינרים עם שם שונה לכל אחד. מ־10 יחידות, בהצעת מחיר אישית.</p>
        <Wa text="היי עדי, אשמח להצעת מחיר להזמנה גדולה">להזמנה גדולה</Wa>
      </div>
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

// Real WhatsApp messages to Adi (Liz sent the screenshots, 22.12). Word for word; "…" and [ ] mark what was cut.
// No names, only the messages (Liz, 22.12). A child's name was taken out.
const THANKS = [
  { about: "על הכיסוי", before: "…והוצאתי את הכיסוי שמרגיש", big: "כל כך רך ונעים", after: "תודה רבה!!" },
  { about: "על המדבקות", before: "", big: "יצא מהמם ממש", after: "[היא] ממש שמחה והחברות כולן התלהבו מהמדבקות ומהתמונות שלה והכל.. תודה!!" },
  { about: "על עדי", before: "עדי תקשיבי", big: "את אלופה", after: "כמה אנרגיה גאה בך" },
];
/** Greeting cards tucked under the satin ribbon of the box. */
export function Thanks() {
  const ref = useTravel<HTMLElement>(0.8, 0.45);
  return (
    <section id="thanks" ref={ref} className="th" aria-labelledby="th-title">
      <h2 id="th-title" className="big"><span>קיבלו מתנה.</span> כתבו תודה.</h2>
      <ul>
        {THANKS.map((t, i) => (
          <li key={t.about} style={{ "--i": i } as React.CSSProperties}>
            <figure>
              <figcaption>{t.about}</figcaption>
              <blockquote>{t.before && <span>{t.before} </span>}<b>{t.big}</b> <span>{t.after}</span></blockquote>
            </figure>
          </li>
        ))}
      </ul>
      <p className="note">הודעות אמיתיות שעדי קיבלה בוואטסאפ, גם מהמשפחה. חלקן מקוצרות.</p>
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

/** The journey ends where it began: the doors close on the gift and the bow comes back. */
export function Close() {
  const { name, named, font, picks } = useGift();
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current!, view = el.firstElementChild as HTMLElement;
    let raf = 0, shown = -1, last = 0;
    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), g = ramp(-r.top, 0, r.height - view.clientHeight);
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      shown = shown < 0 ? g : shown + (g - shown) * (1 - Math.exp(-dt * 8));
      if (Math.abs(g - shown) < 0.001) shown = g;
      view.style.setProperty("--open", (1 - smooth(ramp(shown, 0.05, 0.6))).toFixed(4));
      view.style.setProperty("--off", (1 - smooth(ramp(shown, 0.5, 0.95))).toFixed(4));
      if (shown !== g) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    wake();
    addEventListener("scroll", wake, { passive: true });
    return () => {
      removeEventListener("scroll", wake);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <section ref={box} className="cl" aria-labelledby="cl-title">
      <div className="cl-view">
        <div className="cl-inside" aria-hidden="true"><GiftPhoto id="pack" sizes="(max-width: 760px) 80vw, 40vw" /></div>
        <h2 id="cl-title" className="sr-only">המתנה של {name} עוד לא קיימת.</h2>
        <div className="lid">
          <Wrap
            band={<><span>המתנה של <bdi style={{ "--n": [...name].length } as React.CSSProperties}>{name}</bdi></span>עוד לא קיימת.</>}
            right={<>
              <p className="h-word h-a" aria-hidden="true">המתנה<br />של <bdi style={{ "--n": [...name].length } as React.CSSProperties}>{name}</bdi></p>
              {/* reached with the keyboard while the doors are still open: close them, so the button is seen */}
              <div className="h-go" onFocus={(e) => e.target.matches(":focus-visible") && box.current?.scrollIntoView({ block: "end", behavior: "instant" })}>
                <p>ספרו לעדי למי היא, והיא תהיה כזאת שאין לה תאומה.</p>
                <Wa text={picks.length ? boxMessage(picks, (id) => giftOf(id).short) : giftMessage({ name, named, font })}>{picks.length ? "לשלוח את הקופסה לעדי" : "לספר לעדי בוואטסאפ"}</Wa>
              </div>
            </>}
            left={<p className="h-word h-b" aria-hidden="true">עוד לא<br />קיימת.</p>}
          />
        </div>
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
