"use client";
// Round 10 (Liz, 21.12: Adi's portrait does not fit the site). The "listening" is now something
// you do: a greeting card tied with a bow, with the three questions Adi asks (from the approved
// about text), handwritten. Fill any of them and the card opens as a WhatsApp message to Adi.
// Nothing is stored or sent from the site itself.
import { useState } from "react";
import Image from "next/image";
import { WaIcon } from "./Logo";
import { waLink } from "@/lib/site";

const LINES = [
  { id: "who", q: "למי המתנה?" },
  { id: "now", q: "מה עובר עליה עכשיו?" },
  { id: "smile", q: "מה יגרום לה לחייך?" },
] as const;

export function NoteCard() {
  const [v, setV] = useState<Record<string, string>>({});
  const filled = LINES.filter((l) => v[l.id]?.trim());
  const text = ["היי עדי, אשמח לרעיון למתנה.", ...filled.map((l) => `${l.q} ${v[l.id].trim()}`)].join("\n");

  return (
    <div className="note" data-reveal>
      <div className="note-card">
        <Image className="note-bow" src="/img/box/bow.webp" alt="" width={700} height={468} sizes="220px" />
        {LINES.map((l, k) => (
          <label key={l.id} className="note-line" style={{ "--k": k } as React.CSSProperties}>
            <span>{l.q}</span>
            <input value={v[l.id] ?? ""} maxLength={60} autoComplete="off" onChange={(e) => setV({ ...v, [l.id]: e.target.value })} />
          </label>
        ))}
        <a className="btn btn-primary note-send" href={waLink(text)} target="_blank" rel="noopener">
          <WaIcon className="btn-ic" />
          לשלוח את הכרטיס לעדי
        </a>
        <p className="note-hint">נפתח בוואטסאפ, ואתם שולחים משם.</p>
      </div>
    </div>
  );
}
