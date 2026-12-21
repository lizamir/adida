"use client";
// Chapter 2 "למי המתנה?" and chapter 3 "מה אוהבים לקבל" (round 8, calm boutique line).
// 2: an index of occasions in big type on one side, and on the other a real photo of a gift
//    Adi delivered for that occasion, with 4 matching gifts and their prices. Choosing a line
//    (click, tap, or hover with a mouse) swaps the photo and the gifts.
// 3: a familiar 4-card shop row. The card shows a generated stand-in photo (marked as such);
//    hovering or focusing it turns it over to Adi's real photo, "ככה זה הגיע".
import { useEffect, useState } from "react";
import Image from "next/image";
import { WaIcon } from "./Logo";
import { FAVORITES, OCCASIONS, type Gift } from "@/lib/catalog";
import { saleOn, salePrice, waLink } from "@/lib/site";

function useSale() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(saleOn()), []);
  return on;
}

function Price({ g, sale }: { g: Gift; sale: boolean }) {
  const from = g.from ? "החל מ־" : "";
  if (!sale) return <span className="price"><b>{from}{g.price} ₪</b></span>;
  return (
    <span className="price">
      <s aria-label={`במקום ${g.price} שקלים`}>{g.price} ₪</s>
      <b>{from}{salePrice(g.price)} ₪</b>
    </span>
  );
}

export function ForWho() {
  const [i, setI] = useState(0);
  const sale = useSale();
  const o = OCCASIONS[i];
  return (
    <section id="for-who" className="sec fw" aria-labelledby="fw-title">
      <div className="wrap fw-grid">
        <div className="fw-index">
          <p className="eyebrow">מתנות לפי אירוע</p>
          <h2 id="fw-title" className="sec-title">למי המתנה?</h2>
          <ul className="fw-list">
            {OCCASIONS.map((x, k) => (
              <li key={x.id}>
                <button
                  type="button"
                  className={`fw-line ${k === i ? "is-on" : ""}`}
                  aria-pressed={k === i}
                  aria-controls="fw-stage"
                  onClick={() => setI(k)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setI(k)}
                >
                  <span className="fw-num" aria-hidden="true">0{k + 1}</span>
                  <span className="fw-name">{x.title}</span>
                  <span className="fw-count">{x.gifts.length} מתנות</span>
                </button>
              </li>
            ))}
            <li>
              <a className="fw-line fw-bulk" href="#bulk">
                <span className="fw-num" aria-hidden="true">06</span>
                <span className="fw-name">הזמנות גדולות</span>
                <span className="fw-count">מ־10 יחידות</span>
              </a>
            </li>
          </ul>
        </div>

        <div id="fw-stage" className="fw-stage" aria-live="polite">
          <figure className="fw-photo" key={o.id}>
            <Image src={o.photo} alt={o.photoAlt} fill sizes="(max-width: 900px) 92vw, 40vw" />
            <figcaption className="tag tag-sm">צילום אמיתי · ככה זה הגיע</figcaption>
          </figure>
          <div className="fw-info" key={`${o.id}-info`}>
            <p className="fw-sub">{o.sub}</p>
            <ul className="fw-gifts">
              {o.gifts.map((g) => (
                <li key={g.name}>
                  <Image src={g.img} alt="" width={64} height={64} />
                  <span className="fw-g-name">{g.name}</span>
                  <Price g={g} sale={sale} />
                </li>
              ))}
            </ul>
            <a className="btn btn-ghost" href={waLink(`היי עדי, אני מחפשת מתנה ל${o.ask} ואשמח לרעיון`)} target="_blank" rel="noopener">
              <WaIcon className="btn-ic" />
              לרעיון מעדי
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Favorites() {
  const sale = useSale();
  const [flip, setFlip] = useState<string | null>(null);
  return (
    <section id="gifts" className="sec fav" aria-labelledby="fav-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">מתנות אהובות</p>
          <h2 id="fav-title" className="sec-title">מה אוהבים לקבל</h2>
          <p className="sec-sub">התמונות כאן הן המחשה. לחצו על "ככה זה הגיע" כדי לראות צילום אמיתי של מתנה שעדי הכינה.</p>
        </div>
        <ul className="fav-row">
          {FAVORITES.map((g) => (
            <li key={g.name} className={`card ${flip === g.name ? "is-flip" : ""}`}>
              <div className="card-media">
                <Image className="card-img" src={g.img} alt={`${g.name}, תמונת המחשה`} width={420} height={420} sizes="(max-width: 760px) 44vw, 22vw" />
                {g.real && <Image className="card-real" src={g.real} alt={`${g.name} שעדי הכינה, צילום אמיתי`} fill sizes="(max-width: 760px) 44vw, 22vw" />}
                <span className="card-note">תמונת המחשה</span>
                {g.real && (
                  <button type="button" className="card-flip" aria-pressed={flip === g.name} onClick={() => setFlip(flip === g.name ? null : g.name)}>
                    {flip === g.name ? "חזרה להמחשה" : "ככה זה הגיע"}
                  </button>
                )}
              </div>
              <h3 className="card-name">{g.name}</h3>
              <Price g={g} sale={sale} />
              <a className="card-cta" href={waLink(`היי עדי, אשמח לעצב ${g.name}`)} target="_blank" rel="noopener">
                לעצב עם עדי <span aria-hidden="true">←</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
