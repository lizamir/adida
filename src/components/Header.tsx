"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo, WaIcon } from "./Logo";
import { waLink } from "@/lib/site";

const NAV = [
  { href: "#for-who", label: "מתנות לפי אירוע" },
  { href: "#gifts", label: "כל המתנות" },
  { href: "#bulk", label: "הזמנות גדולות" },
  { href: "#how", label: "איך מזמינים" },
];

export function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(scrollY > innerHeight * 0.6);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`header ${solid ? "is-solid" : ""}`}>
      <div className="wrap header-row">
        <Link href="/" className="header-logo" aria-label="Adida, לדף הבית">
          <Logo color />
        </Link>
        <nav aria-label="ראשי" className="header-nav">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>{n.label}</a>
          ))}
        </nav>
        <a className="btn btn-ghost btn-sm" href={waLink("היי עדי, הגעתי מהאתר של Adida 🎁")} target="_blank" rel="noopener">
          <WaIcon className="btn-ic" />
          <span className="hide-sm">וואטסאפ לעדי</span>
          <span className="sr-only sm-only">וואטסאפ לעדי</span>
        </a>
      </div>
    </header>
  );
}
