"use client";
// Small shared parts: price, the round "add to the box" button, WhatsApp button, the bow and its ribbon.
import { useEffect, useState } from "react";
import { WaIcon } from "../Logo";
import { giftOf } from "@/lib/catalog";
import { addPick } from "@/lib/personal";
import { salePrice, saleOn, waLink } from "@/lib/site";

export function useSale() {
  const [sale, setSale] = useState(true); // the date is read in the browser only
  useEffect(() => setSale(saleOn()), []);
  return sale;
}

export function Price({ id }: { id: string }) {
  const sale = useSale();
  const g = giftOf(id);
  return (
    <p className="price">
      {g.from && <small>החל מ־</small>}
      <b>{sale ? salePrice(g.price) : g.price} ₪</b>
      {sale && <s><span className="sr-only">במקום </span>{g.price} ₪</s>}
    </p>
  );
}

export function Wa({ text, children, className = "" }: { text: string; children: React.ReactNode; className?: string }) {
  return (
    <a className={`wa ${className}`} href={waLink(text)} target="_blank" rel="noopener"><WaIcon /><span>{children}</span></a>
  );
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Puts a gift in the box; a small copy of it flies to the box button in the header. */
export function AddButton({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  const [done, setDone] = useState<"" | "in" | "full">("");
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(""), 2200);
    return () => clearTimeout(t);
  }, [done]);
  const add = (e: React.MouseEvent<HTMLButtonElement>) => {
    const ok = addPick(id);
    setDone(ok ? "in" : "full");
    const box = document.getElementById("box-button");
    if (!ok || !box || calm()) return;
    const from = e.currentTarget.getBoundingClientRect(), to = box.getBoundingClientRect();
    const ghost = document.createElement("img");
    ghost.src = `${process.env.NEXT_PUBLIC_BASE ?? ""}${giftOf(id).img}`;
    ghost.alt = "";
    ghost.className = "fly";
    ghost.style.cssText = `left:${from.left + from.width / 2 - 45}px;top:${from.top - 60}px`;
    document.body.append(ghost);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top - 15);
    ghost.animate(
      [{ transform: "scale(.5)", opacity: 0 }, { transform: "translateY(-30px) rotate(-6deg)", opacity: 1, offset: 0.25 }, { transform: `translate(${dx}px, ${dy}px) rotate(10deg) scale(.16)`, opacity: 1 }],
      { duration: 900, easing: "cubic-bezier(.6,0,.2,1)" },
    ).onfinish = () => {
      ghost.remove();
      box.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
    };
  };
  return (
    <button type="button" className={`add ${className}`} onClick={add}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={done === "in" ? "M5 12.5 10 17.5 19 7" : "M12 5v14M5 12h14"} /></svg>
      <span aria-live="polite">{done === "in" ? "בקופסה" : done === "full" ? "הקופסה מלאה" : children}</span>
      <span className="sr-only">: {giftOf(id).name}</span>
    </button>
  );
}

/** The gift seen from above: two linen doors, a satin ribbon in four arms, and the bow on top. */
export function Wrap({ right, left, band }: { right: React.ReactNode; left: React.ReactNode; band: React.ReactNode }) {
  return (
    <>
      <div className="door door-r"><div className="door-in">{right}</div><i className="door-back" /></div>
      <div className="door door-l"><div className="door-in">{left}</div><i className="door-back" /></div>
      <i className="arm arm-left" /><i className="arm arm-right" /><i className="arm arm-top" /><i className="arm arm-bottom" />
      <i className="bow" />
      {/* on a phone the headline is printed on a paper band around the box, so it can be large */}
      <p className="band" aria-hidden="true">{band}</p>
    </>
  );
}
