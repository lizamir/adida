"use client";
// The journey: a gift seen from above opens, and one long scroll flies through its rooms, window after
// window, until the last window becomes the page of the shop. Real photos, no video and no WebGL: a few
// layers that only change scale. With reduced motion (or no JS) the same rooms stand one under another.
import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { GiftPhoto } from "./GiftPhoto";
import { AddButton, Price, Wrap } from "./bits";
import { AXIS, DIVE, HOLD, OPEN, ramp, roomAt, scales, smooth, total } from "./flight";
import { NameField } from "../NameField";
import { giftOf } from "@/lib/catalog";

// r: radius of the window as a share of the picture's width, from make-world.mjs
export const ROOMS = [
  { id: "birth", word: "לידה", gift: "onesie", line: "לביקור הראשון, עם השם של התינוק.", w: 2037, h: 1115, r: 314.4, mw: 1068, mh: 1550, mr: 312.9 },
  { id: "teachers", word: "גננת", gift: "cup", line: "השם שלה, ו\"תודה\" מכל הילדים.", w: 2013, h: 1097, r: 328, mw: 1067, mh: 1420, mr: 295.4 },
  { id: "friend", word: "חברה", gift: "mask", line: "הכינוי שלכן. רק היא תבין.", w: 2045, h: 1048, r: 331.2, mw: 1071, mh: 1614, mr: 326.9 },
  { id: "home", word: "בית", gift: "board", line: "הקדשה על קרש, לבית החדש.", w: 2038, h: 1138, r: 366.4, mw: 1070, mh: 1649, mr: 345.8 },
] as const;
const PHONE = "(max-width: 760px)";

function RoomPicture({ room, first }: { room: (typeof ROOMS)[number]; first: boolean }) {
  const wide = getImageProps({ src: `/img/world/${room.id}.webp`, alt: "", width: room.w, height: room.h, sizes: "115vw" }).props;
  const tall = getImageProps({ src: `/img/world/${room.id}-m.webp`, alt: "", width: room.mw, height: room.mh, sizes: "140vw" }).props;
  return (
    <picture>
      <source media={PHONE} srcSet={tall.srcSet} sizes={tall.sizes} />
      <img src={wide.src} srcSet={wide.srcSet} sizes={wide.sizes} alt="" className="rm-pic" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "low"} decoding="async" draggable={false} />
    </picture>
  );
}

export function Stage() {
  const box = useRef<HTMLDivElement>(null);
  const want = useRef(-1);
  const [at, setAt] = useState(-1); // the room on the screen, -1 = the closed gift

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current!, view = el.querySelector<HTMLElement>(".st-view")!;
    const rooms = [...el.querySelectorAll<HTMLElement>(".rm")];
    const texts = rooms.map((r) => r.querySelector<HTMLElement>(".rm-text")!), gifts = rooms.map((r) => r.querySelector<HTMLElement>(".rm-gift")!);
    const worlds = rooms.map((r) => r.querySelector<HTMLElement>(".rm-world")!);
    const end = total(ROOMS.length);
    let through: number[] = [], cover: number[] = [], raf = 0, shown = -1, last = 0, active = -2, passed = false;
    const doors = view.querySelectorAll<HTMLElement>(".door");

    const measure = () => {
      const W = view.clientWidth, H = view.clientHeight, phone = matchMedia(PHONE).matches;
      if (W < 2 || H < 2) return;
      const corner = Math.hypot(W * AXIS.x, H * Math.max(AXIS.y, 1 - AXIS.y));
      const radius = ROOMS.map((r) => {
        const [w, h, rad] = phone ? [r.mw, r.mh, r.mr] : [r.w, r.h, r.r];
        return rad * Math.max(W / w, H / h);
      });
      through = radius.map((r) => (corner / r) * 1.06);
      cover = radius.map((r) => r / Math.min(W * AXIS.x, H * AXIS.y));
      shown = -1;
      wake();
    };
    const goal = () => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / (r.height - view.clientHeight))) * end;
    };
    const paint = (t: number) => {
      const off = smooth(ramp(t, 0.12, 0.72)), open = smooth(ramp(t, 0.5, OPEN));
      view.style.setProperty("--off", off.toFixed(4));
      view.style.setProperty("--open", open.toFixed(4));
      view.classList.toggle("is-open", open >= 1);
      const s = scales(t, through, cover);
      rooms.forEach((room, i) => {
        const u = t - roomAt(i);
        const gone = u >= HOLD + DIVE - 0.001 && i < ROOMS.length - 1;
        const seen = !gone && u > -2 * (HOLD + DIVE); // this room and the two behind it
        room.style.visibility = seen ? "visible" : "hidden";
        if (!seen) return;
        worlds[i].style.transform = `scale(${s[i].toFixed(4)})`;
        // the gift hangs closer to us than the wall, so it passes the camera first
        const near = Math.pow(s[i], 1.45);
        // never fades: it swings in from its own side, and out past us
        const come = smooth(ramp(u, i === 0 ? -0.7 : -0.62, 0)), leave = ramp(u, HOLD, HOLD + 0.6);
        gifts[i].style.transform = `scale(${near.toFixed(4)})`;
        gifts[i].style.visibility = u > -1.05 ? "inherit" : "hidden";
        gifts[i].style.setProperty("--away", (1 - come + leave * leave).toFixed(4));
        const tin = smooth(ramp(u, -0.28, 0.04)), tout = smooth(ramp(u, HOLD - 0.06, HOLD + 0.26));
        texts[i].style.opacity = String(tin * (1 - tout));
        texts[i].style.setProperty("--in", (1 - tin).toFixed(4));
        texts[i].style.setProperty("--out", tout.toFixed(4));
      });
      const now = t < OPEN - 0.3 || t > end - 0.65 ? -1 : Math.min(ROOMS.length - 1, Math.max(0, Math.floor((t - OPEN + 0.3) / (HOLD + DIVE))));
      if (now !== active) {
        active = now;
        rooms.forEach((r, i) => (r.inert = i !== now));
        setAt(now);
        // after "open the gift" or a room button, the keyboard goes on from that room
        if (now >= 0 && now === want.current) {
          want.current = -1;
          rooms[now].querySelector("h2")!.focus({ preventScroll: true });
        }
      }
      const past = t > OPEN - 0.3;
      if (past !== passed) doors.forEach((d) => (d.inert = passed = past));
    };
    // follows the scroll softly; the page itself scrolls natively
    const frame = (now: number) => {
      raf = 0;
      const g = goal(), dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      shown = shown < 0 || Math.abs(g - shown) > 2.4 ? g : shown + (g - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(g - shown) < 0.0006) shown = g;
      if (through.length) paint(shown);
      if (shown !== g) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = (i: number) => {
    const el = box.current!, view = el.querySelector<HTMLElement>(".st-view")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return document.getElementById(ROOMS[i].id)?.scrollIntoView();
    want.current = i;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((roomAt(i) + HOLD * 0.4) / total(ROOMS.length)) * (el.offsetHeight - view.clientHeight), behavior: "smooth" });
  };

  return (
    <div ref={box} className="st" style={{ "--len": total(ROOMS.length) } as React.CSSProperties}>
      <div className="st-view">
        <div className="lid">
          <h1 className="sr-only">מתנה שאין לה תאומה.</h1>
          <Wrap
            band={<><span>מתנה שאין</span>לה תאומה.</>}
            right={<>
              <p className="h-word h-a" aria-hidden="true">מתנה<br />שאין</p>
              <div className="h-go">
                <p>מספרים לעדי למי ולמה, רואים את המתנה באתר לפני שמזמינים, ומקבלים אותה תוך שבוע.</p>
                <button type="button" className="btn" onClick={() => go(0)}>לפתוח את המתנה</button>
              </div>
            </>}
            left={<>
              <div className="h-tag"><NameField className="h-field" input="h-input" /></div>
              <p className="h-word h-b" aria-hidden="true">לה<br />תאומה.</p>
            </>}
          />
        </div>
        {[...ROOMS].map((r, i) => {
          const g = giftOf(r.gift);
          return (
            <section key={r.id} id={r.id} className={`rm rm-${r.id} ${at === i ? "is-now" : ""}`} style={{ zIndex: 10 - i }} aria-labelledby={`rm-${r.id}`}>
              <div className="rm-world"><RoomPicture room={r} first={i === 0} /></div>
              <div className="rm-gift"><div><GiftPhoto id={r.gift} sizes="(max-width: 760px) 80vw, 40vw" eager={i === 0} /></div></div>
              <div className="rm-text">
                <h2 id={`rm-${r.id}`} className="rm-word" tabIndex={-1}>{r.word}</h2>
                <div className="rm-tag">
                  <h3>{g.name}</h3>
                  <p>{r.line}</p>
                  <Price id={g.id} />
                  <AddButton id={g.id}>לקופסה</AddButton>
                </div>
              </div>
            </section>
          );
        })}
        <nav className={`st-nav ${at >= 0 ? "is-on" : ""}`} aria-label="חדרים" inert={at < 0}>
          {ROOMS.map((r, i) => <button key={r.id} type="button" aria-current={at === i ? "true" : undefined} onClick={() => go(i)}>{r.word}</button>)}
          <a href="#gifts">לכל המתנות</a>
        </nav>
      </div>
    </div>
  );
}
