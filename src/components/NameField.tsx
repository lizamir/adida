"use client";
// The name field (hero, and again next to the lettering choices: both write to the same store).
// Up to 12 letters. Typing more is not cut in silence: a short note explains the limit.
import { useId, useState } from "react";
import { DEFAULT_NAME, dirOf, MAX_NAME, setGift, useGift } from "@/lib/personal";

export function NameField({ className, label, input, onName }: { className: string; label?: string; input?: string; onName?: () => void }) {
  const { raw } = useGift();
  const [over, setOver] = useState(false);
  const id = useId();
  const change = (v: string) => {
    const letters = [...v];
    const tooLong = letters.length > MAX_NAME;
    setOver(tooLong);
    // at the limit already: keep the name as it was, wherever the extra letter was typed
    if (tooLong && [...raw].length === MAX_NAME) return;
    setGift({ name: letters.slice(0, MAX_NAME).join("") });
    onName?.();
  };
  return (
    <div className="nf">
      <p id={id} role="status" className="nf-note">{over ? `עד ${MAX_NAME} תווים, כדי שהשם ייראה יפה על המתנה.` : ""}</p>
      <label className={className}>
        <span className={label}>מה לכתוב?</span>
        <input className={input} style={{ "--n": [...raw].length || 4 } as React.CSSProperties} value={raw} placeholder={DEFAULT_NAME} dir={dirOf(raw || DEFAULT_NAME)} aria-describedby={id} onChange={(e) => change(e.target.value)} onBlur={() => setOver(false)} autoComplete="off" spellCheck={false} />
      </label>
    </div>
  );
}
