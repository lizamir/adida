// The last chapters (round 8, calm boutique line). Texts from content.md (approved).
// - About: Adi's story next to a greeting card with the three questions she asks (NoteCard.tsx).
// - Bulk: the one dark band of the page. Two rows of gift tags slide with the scroll, each with
//   another name (examples), and the visitor's own name among them in rose.
// - Closing and footer: the real contact details only.
import { Logo, WaIcon } from "./Logo";
import { INSTAGRAM, waLink } from "@/lib/site";
import { BulkRows } from "./Showcase";
import { NoteCard } from "./NoteCard";

export function About() {
  return (
    <section id="about" className="sec about" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <div className="about-text" data-reveal>
          <p className="eyebrow">הכירו את Adida</p>
          <h2 id="about-title" className="sec-title about-title">מאחורי כל מתנה יש הקשבה.</h2>
          <p className="about-body">
            Adida נולדה מהאהבה של עדי לאנשים. ביום־יום היא עובדת סוציאלית, ומשם היא יודעת להקשיב: למי המתנה, מה עובר עליה עכשיו, ומה יגרום לה לחייך. ואז היא מכינה את המתנה ביד, בחריש. בגלל זה אין שתי מתנות זהות.
          </p>
          <p className="about-sign">עדי · אמא לשלושה · מכינה כל מתנה ביד</p>
        </div>
        <NoteCard />
      </div>
    </section>
  );
}

export function Bulk() {
  return (
    <section id="bulk" className="sec bulk" aria-labelledby="bulk-title">
      <div className="wrap bulk-text">
        <p className="eyebrow">הזמנות גדולות</p>
        <h2 id="bulk-title" className="sec-title">לכל הגן. לכל הצוות.</h2>
        <p className="sec-sub">כוסות, בקבוקים, תיקים וסינרים עם שם שונה לכל אחד. מ־10 יחידות, בהצעת מחיר אישית.</p>
        <a className="btn btn-primary" href={waLink("היי עדי, אשמח להצעת מחיר להזמנה גדולה")} target="_blank" rel="noopener">
          <WaIcon className="btn-ic" />
          להזמנה גדולה
        </a>
      </div>
      <BulkRows />
    </section>
  );
}

export function Closing() {
  return (
    <section className="sec close" aria-labelledby="close-title">
      <div className="wrap close-inner" data-reveal>
        <h2 id="close-title" className="close-title">המתנה הבאה שלכם עוד לא קיימת.</h2>
        <p className="sec-sub">ספרו לעדי למי היא, והיא תהיה כזאת שאין לה תאומה.</p>
        <div className="close-ctas">
          <a className="btn btn-primary" href="#for-who">מצאו מתנה</a>
          <a className="btn btn-ghost" href={waLink("היי עדי, הגעתי מהאתר של Adida ואשמח לעזרה במתנה 🎁")} target="_blank" rel="noopener">
            <WaIcon className="btn-ic" />
            וואטסאפ לעדי
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <nav aria-label="תחתון" className="foot-col">
          <h3 className="foot-h">באתר</h3>
          <a href="#for-who">מתנות לפי אירוע</a>
          <a href="#gifts">מתנות אהובות</a>
          <a href="#bulk">הזמנות גדולות</a>
          <a href="#how">איך מזמינים</a>
        </nav>
        <div className="foot-col">
          <h3 className="foot-h">דברו עם עדי</h3>
          <a href={waLink("היי עדי, הגעתי מהאתר של Adida 🎁")} target="_blank" rel="noopener">וואטסאפ</a>
          <a href="tel:+972507257190"><span dir="ltr">050‑7257190</span></a>
          <a href="mailto:Adistrasler@gmail.com">Adistrasler@gmail.com</a>
          <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener"><span dir="ltr">@{INSTAGRAM}</span></a>
        </div>
        <div className="foot-col">
          <h3 className="foot-h">משלוח ואיסוף</h3>
          <p>משלוח לכל הארץ בדואר ישראל</p>
          <p>איסוף מחריש בתיאום</p>
        </div>
      </div>
      <div className="wrap foot-mark" aria-hidden="true">
        <Logo />
      </div>
      <p className="wrap foot-legal">© Adida 2026</p>
    </footer>
  );
}
