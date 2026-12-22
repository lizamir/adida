"use client";
// Logo, WhatsApp and the visitor's box. The box is a printed slip: every gift with its own name,
// the estimate, and one WhatsApp message to Adi. Nothing is paid or sent from the site itself.
import { useRef } from "react";
import { GiftPhoto } from "./GiftPhoto";
import { useSale, Wa } from "./bits";
import { giftOf } from "@/lib/catalog";
import { boxMessage, dropPick, useGift } from "@/lib/personal";
import { salePrice } from "@/lib/site";

export function Header() {
  const { picks } = useGift();
  const sale = useSale();
  const box = useRef<HTMLDialogElement>(null);
  const cost = (id: string) => (sale ? salePrice(giftOf(id).price) : giftOf(id).price);
  const sum = picks.reduce((a, p) => a + cost(p.id), 0);
  const open = () => {
    box.current?.showModal();
    document.documentElement.classList.add("is-held");
  };
  // the removed line takes its button with it: move to the next one, or to the title
  const drop = (button: HTMLElement, key: number) => {
    const line = button.closest("li")!, next = (line.nextElementSibling ?? line.previousElementSibling)?.querySelector("button");
    (next ?? document.getElementById("slip-title"))?.focus();
    dropPick(key);
  };
  return (
    <>
      <header className="hd">
        <a className="hd-logo" href="#main" aria-label="Adida, לראש הדף">ADIDA</a>
        <div className="hd-end">
          <button type="button" id="box-button" className="hd-box" aria-haspopup="dialog" onClick={open}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v10H4zM3 6.5h18V10H3zM12 6.5V20M12 6.5C9 6.5 7.5 5.4 7.5 4S11 2.6 12 6.5C13 2.6 16.5 2.6 16.5 4S15 6.5 12 6.5" /></svg>
            <span className="hd-long">הקופסה שלי</span>
            <b>{picks.length}<span className="sr-only"> מתנות</span></b>
          </button>
          <Wa text="היי עדי, הגעתי מהאתר של Adida ואשמח לעזרה במתנה" className="hd-wa"><span className="hd-long">וואטסאפ לעדי</span><span className="hd-short sr-only">וואטסאפ לעדי</span></Wa>
        </div>
      </header>
      <dialog ref={box} className="slip" aria-labelledby="slip-title" onClose={() => document.documentElement.classList.remove("is-held")} onClick={(e) => e.target === box.current && box.current?.close()}>
        <div className="slip-in">
          <h2 id="slip-title" tabIndex={-1}>הקופסה שלי</h2>
          {picks.length === 0 ? (
            <p className="slip-empty">עוד אין כאן מתנות. כותבים שם, בוחרים מתנה, ולוחצים &quot;לקופסה&quot;.</p>
          ) : (
            <>
              <ul>
                {picks.map((p) => (
                  <li key={p.key}>
                    <span className="slip-pic"><GiftPhoto id={p.id} name={p.name} font={p.font} sizes="80px" /></span>
                    <span><strong>{giftOf(p.id).name}</strong><small>{p.named ? <>עם השם <bdi>{p.name}</bdi></> : "השם ייכתב בהמשך"}</small></span>
                    <b>{giftOf(p.id).from && <small>החל מ־</small>}{cost(p.id)} ₪</b>
                    <button type="button" onClick={(e) => drop(e.currentTarget, p.key)}><span className="sr-only">להוציא מהקופסה: {giftOf(p.id).name}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18" /></svg></button>
                  </li>
                ))}
              </ul>
              <p className="slip-sum"><span>הערכה, לפני משלוח</span><b>{picks.some((p) => giftOf(p.id).from) && <small>החל מ־</small>}{sum} ₪</b></p>
              <Wa text={boxMessage(picks, (id) => giftOf(id).short)}>לשלוח לעדי בוואטסאפ</Wa>
              <p className="slip-note">עדי שולחת הדמיה סופית, ומכינה רק אחרי שאישרתם. משלמים לה ישירות בביט או בפייבוקס. משלוח 20 ₪, או איסוף מחריש.</p>
            </>
          )}
          <button type="button" className="btn btn-line" onClick={() => box.current?.close()}>לחזור לאתר</button>
        </div>
      </dialog>
    </>
  );
}
