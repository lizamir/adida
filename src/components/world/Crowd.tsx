"use client";
// Big orders: the cups of a whole kindergarten ride a merry-go-round. The scroll turns it, a finger can spin it.
import { useRef } from "react";
import { GiftPhoto } from "./GiftPhoto";
import { Wa } from "./bits";
import { useScrub } from "./useScrub";

const NAMES = ["מאיה", "יובל", "שירה", "איתי", "תמר", "דניאל", "רוני", "אורי", "הילה", "נעם"];
const TURN = 430; // degrees, from the first sight of the section to its end

export function Crowd() {
  const box = useRef<HTMLElement>(null), ring = useRef<HTMLDivElement>(null), wake = useRef(() => {});
  const spin = useRef({ by: 0, v: 0, held: false, x: 0, at: 0, seen: 0, lean: 0 });
  useScrub(box, ({ g, dt }) => {
    const s = spin.current;
    if (!s.held) { s.by += s.v * dt; s.v *= Math.exp(-dt * 1.9); if (Math.abs(s.v) < 1.5) s.v = 0; }
    const rot = -g * TURN + s.by, speed = (rot - s.seen) / dt;
    s.seen = rot;
    // the cups lean outwards while it turns, like on a real one
    s.lean += (Math.max(-9, Math.min(9, speed * 0.05)) - s.lean) * (1 - Math.exp(-dt * 6));
    ring.current!.style.setProperty("--rot", `${rot.toFixed(2)}deg`);
    ring.current!.style.setProperty("--lean", `${s.lean.toFixed(2)}deg`);
    return s.held || s.v !== 0 || Math.abs(s.lean) > 0.05;
  }, 1, wake);
  const down = (e: React.PointerEvent) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(spin.current, { held: true, v: 0, x: e.clientX, at: e.timeStamp });
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spin.current;
    if (!s.held) return;
    const d = ((e.clientX - s.x) / e.currentTarget.clientWidth) * 150, dt = Math.max(8, e.timeStamp - s.at) / 1000;
    s.by += d;
    s.v = s.v * 0.6 + (d / dt) * 0.4;
    s.x = e.clientX;
    s.at = e.timeStamp;
    wake.current();
  };
  const up = (e: React.PointerEvent) => {
    const s = spin.current;
    if (!s.held) return;
    s.held = false;
    s.v = e.timeStamp - s.at > 90 ? 0 : Math.max(-420, Math.min(420, s.v));
    wake.current();
  };
  return (
    <section id="bulk" ref={box} className="cr" aria-labelledby="cr-title">
      <div className="cr-view">
        <h2 id="cr-title" className="big"><span>לכל הגן.</span> לכל הצוות.</h2>
        <div ref={ring} className="cr-ring" aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <i className="cr-floor" />
          {NAMES.map((n, i) => (
            <div key={n} className="cr-seat" style={{ "--i": i } as React.CSSProperties}>
              <i /><div><GiftPhoto id="cup" name={n} font="soft" sizes="(max-width: 760px) 30vw, 16vw" /></div>
            </div>
          ))}
        </div>
        <div className="cr-text">
          <p>כוסות, בקבוקים, תיקים וסינרים עם שם שונה לכל אחד. מ־10 יחידות, בהצעת מחיר אישית.</p>
          <Wa text="היי עדי, אשמח להצעת מחיר להזמנה גדולה">להזמנה גדולה</Wa>
        </div>
      </div>
    </section>
  );
}
