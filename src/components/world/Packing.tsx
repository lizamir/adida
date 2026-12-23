"use client";
// The journey ends where it began. The gifts drop into the box, its lid folds shut, the camera dives
// onto the red lid, and the ribbon ties itself. The layers of the box: scripts/split-pack.mjs.
import { useRef } from "react";
import Image from "next/image";
import { GiftPhoto } from "./GiftPhoto";
import { Wa, Wrap } from "./bits";
import { ramp, smooth } from "./flight";
import { useScrub } from "./useScrub";
import { boxMessage, giftMessage, useGift } from "@/lib/personal";
import { giftOf } from "@/lib/catalog";

// how wide each gift lies in the box, where its top rests and how it leans (pixels of the 721 x 1000 photo)
const LIE: Record<string, { w: number; top: number; r: number; front?: boolean }> = {
  onesie: { w: 268, top: 498, r: -5 }, cup: { w: 142, top: 486, r: 5 }, mask: { w: 262, top: 636, r: -4, front: true },
  bottle: { w: 88, top: 494, r: -8 }, candle: { w: 146, top: 560, r: 6, front: true }, tote: { w: 196, top: 500, r: -4 },
  shirt: { w: 280, top: 548, r: 4 }, board: { w: 196, top: 500, r: 6 }, apron: { w: 190, top: 500, r: -5 },
  pacifier: { w: 44, top: 500, r: 14 }, pack: { w: 200, top: 500, r: -3 },
};
// left edge of each gift when the visitor has not filled a box: [gift, x]
const SHOW: [string, number][] = [["onesie", 58], ["bottle", 330], ["cup", 408], ["mask", 158], ["candle", 536]];
const FALL_FROM = 0.02, FALL_TO = 0.5, SHUT = [0.54, 0.7], DIVE = [0.7, 0.84], TIE = [0.8, 0.985];

export function Packing() {
  const { name, named, font, picks } = useGift();
  const box = useRef<HTMLElement>(null), view = useRef<HTMLDivElement>(null);
  // the visitor's own gifts, if there are any; otherwise a full box as an example
  const own = picks.slice(0, 5);
  const gifts = own.length
    ? own.map((p, i) => {
        const w = LIE[p.id].w, room = 620, step = own.length > 1 ? (room - 170) / (own.length - 1) : 0;
        return { key: p.key, id: p.id, name: p.name, font: p.font, x: Math.max(44, Math.min(676 - w, (own.length > 1 ? 50 + 85 + i * step : 360) - w / 2)) };
      })
    : SHOW.map(([id, x], i) => ({ key: i, id, name, font, x }));

  useScrub(box, ({ g }) => {
    const v = view.current!, items = v.querySelectorAll<HTMLElement>(".pk-gift"), n = items.length;
    let knock = 0;
    items.forEach((el, i) => {
      const span = (FALL_TO - FALL_FROM) / (n + 1.1), u = ramp(g, FALL_FROM + i * span, FALL_FROM + (i + 1.6) * span);
      const fall = ramp(u, 0, 0.7), after = ramp(u, 0.7, 1);
      const hop = Math.sin(after * Math.PI) * (1 - after) * 26; // one small bounce on the tissue
      el.style.setProperty("--up", (1 - fall * fall).toFixed(4));
      el.style.setProperty("--hop", hop.toFixed(2));
      if (after > 0 && after < 1) knock += Math.sin(after * Math.PI * 2) * (1 - after);
    });
    const shut = ramp(g, SHUT[0], SHUT[1]), e = shut * shut * (2.2 - 1.2 * shut); // slow start, then it drops
    const dive = smooth(ramp(g, DIVE[0], DIVE[1]));
    if (shut === 1) knock += Math.sin(ramp(g, SHUT[1], SHUT[1] + 0.03) * Math.PI) * 0.7;
    v.style.setProperty("--knock", knock.toFixed(3));
    v.style.setProperty("--shut", e.toFixed(4));
    v.style.setProperty("--dive", dive.toFixed(4));
    v.style.setProperty("--skin", smooth(ramp(g, DIVE[0] + 0.07, DIVE[1])).toFixed(4));
    v.style.setProperty("--off", (1 - smooth(ramp(g, TIE[0], TIE[1]))).toFixed(4));
    v.classList.toggle("is-shutting", shut > 0);
    v.classList.toggle("is-tied", g > TIE[0]);
  });

  const n = { "--n": [...name].length } as React.CSSProperties;
  return (
    <section ref={box} className="cl" aria-labelledby="cl-title">
      <div ref={view} className="cl-view">
        <h2 id="cl-title" className="sr-only">המתנה של {name} עוד לא קיימת.</h2>
        <p className="pk-say" aria-hidden="true"><span>הכול</span> <b>נכנס.</b></p>
        <div className="pk" aria-hidden="true">
          <i className="pk-ground" />
          <Image className="pk-in" src="/img/world/box-in.webp" alt="" width={721} height={1000} sizes="(max-width: 760px) 84vw, 56vh" />
          <div className="pk-lid">
            <div><Image src="/img/world/box-lid.webp" alt="" width={721} height={1000} sizes="(max-width: 760px) 84vw, 56vh" /><b>ADIDA</b></div>
            <i />
          </div>
          {gifts.map((it) => {
            const l = LIE[it.id], g = giftOf(it.id);
            return (
              <div key={it.key} className={`pk-gift${l.front ? " is-front" : ""}`} style={{ left: `${(it.x / 721) * 100}%`, top: `${l.top / 10}%`, width: `${(l.w / 721) * 100}%`, "--r": `${l.r}deg`, "--h": (l.w * g.h) / g.w / 1000 } as React.CSSProperties}>
                <GiftPhoto id={it.id} name={it.name} font={it.font} sizes="(max-width: 760px) 46vw, 24vw" />
              </div>
            );
          })}
          <Image className="pk-front" src="/img/world/box-front.webp" alt="" width={721} height={1000} sizes="(max-width: 760px) 84vw, 56vh" />
        </div>
        <div className="lid">
          <Wrap
            band={<><span>המתנה של <bdi style={n}>{name}</bdi></span>עוד לא קיימת.</>}
            right={<>
              <p className="h-word h-a" aria-hidden="true">המתנה<br />של <bdi style={n}>{name}</bdi></p>
              {/* reached with the keyboard while the box is still open: go to the end, so the button is seen */}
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
