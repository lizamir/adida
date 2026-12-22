"use client";
// The familiar, quick part: every gift with a price, and a place to try the name and the lettering.
import { useRef, useState } from "react";
import { GiftPhoto } from "./GiftPhoto";
import { AddButton, Price, useSale, Wa } from "./bits";
import { NameField } from "../NameField";
import { giftOf, OCCASIONS, ON_PRODUCT } from "@/lib/catalog";
import { FONTS, giftMessage, setGift, useGift } from "@/lib/personal";
import { fmtDate, LAUNCH_END } from "@/lib/site";

const FIT: Record<string, string> = { pacifier: "tall", bottle: "tall", cup: "tall", mask: "wide", shirt: "wide" };

export function Shop() {
  const [occ, setOcc] = useState("all");
  const [pick, setPick] = useState("onesie");
  const studio = useRef<HTMLElement>(null);
  const sale = useSale();
  const { font, name, named } = useGift();
  const list = occ === "all" ? ON_PRODUCT : OCCASIONS.find((o) => o.id === occ)!.gifts;
  const tryOn = (id: string) => {
    setPick(id);
    studio.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <>
      <section id="gifts" className="sh" aria-labelledby="sh-title">
        <h2 id="sh-title" className="big"><span>כל</span> המתנות.</h2>
        <div className="sh-top">
          <p>מתנות אישיות בעבודת יד.{sale && <> 30% הנחת השקה על הכול, עד {fmtDate(LAUNCH_END)}.</>}</p>
          <div className="chips" role="group" aria-label="סינון לפי אירוע">
            {[{ id: "all", word: "הכול" }, ...OCCASIONS].map((o) => <button key={o.id} type="button" aria-pressed={occ === o.id} onClick={() => setOcc(o.id)}>{o.word}</button>)}
          </div>
        </div>
        <ul className="sh-list">
          {list.map((g) => (
            <li key={g.id} className={`card is-${FIT[g.id] ?? "square"}`}>
              <button type="button" className="card-pic" onClick={() => tryOn(g.id)}>
                <GiftPhoto id={g.id} sizes="(max-width: 760px) 45vw, 22vw" />
                <span className="card-try">לנסות שם</span>
                <span className="sr-only"> על {g.name}</span>
              </button>
              <div className="card-text"><h3>{g.name}</h3><Price id={g.id} /></div>
              <AddButton id={g.id} className="add-s">לקופסה</AddButton>
            </li>
          ))}
          <li className="card card-ask">
            <h3>אפשר משהו שלא מופיע באתר?</h3>
            <p>כתבו לעדי מה אתם מחפשים.</p>
            <Wa text="היי עדי, אני מחפשת מתנה ואשמח לרעיון">לשאול את עדי</Wa>
          </li>
        </ul>
        <p className="note">התמונות הן הדמיה. לפני שהיא מכינה, עדי שולחת הדמיה סופית לאישור.</p>
      </section>

      <section id="studio" ref={studio} className="su" aria-labelledby="su-title">
        <div className="su-text">
          <h2 id="su-title" className="big"><span>ככה המתנה</span> שלכם תיראה.</h2>
          <NameField className="su-field" input="su-input" />
          <fieldset className="su-fonts">
            <legend>סגנון הכתב</legend>
            {FONTS.map((f) => (
              <label key={f.id}>
                <input type="radio" name="su-font" className="sr-only" checked={font === f.id} onChange={() => setGift({ font: f.id })} />
                <span style={{ fontFamily: `var(${f.v})`, fontWeight: f.weight, "--n": [...name].length } as React.CSSProperties}>{name}</span>
                <small>{f.label}</small>
              </label>
            ))}
          </fieldset>
          <div className="su-go">
            <AddButton id={pick}>לקופסה</AddButton>
            <Wa text={giftMessage({ product: giftOf(pick).short, name, named, font })}>להזמין רק את זה</Wa>
          </div>
        </div>
        <div className={`su-stage is-${FIT[pick] ?? "square"}`}>
          <i className="su-hole" />
          <div className="su-gift" key={pick}><GiftPhoto id={pick} sizes="(max-width: 760px) 90vw, 50vw" /></div>
          <div className="su-name"><strong>{giftOf(pick).name}</strong> <Price id={pick} /></div>
        </div>
        <div className="su-row" role="group" aria-label="על איזו מתנה">
          {ON_PRODUCT.map((g) => (
            <button key={g.id} type="button" aria-pressed={pick === g.id} onClick={() => setPick(g.id)}>{g.short}</button>
          ))}
        </div>
      </section>
    </>
  );
}
