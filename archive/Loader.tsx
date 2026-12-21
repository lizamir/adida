"use client";
// Branded loader: a string ties onto a gift tag while fonts and the 3D box load.
// Real progress (fonts + page load), never longer than 1.5s, skipped with reduced motion.
import { useEffect, useState } from "react";

/** Tells the hero the curtain is up, so the box builds in view. */
function announce() {
  (window as unknown as { __adidaReady?: boolean }).__adidaReady = true;
  window.dispatchEvent(new Event("adida:ready"));
}

export function Loader() {
  const [p, setP] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      announce();
      return setGone(true);
    }
    let done = 0;
    const steps = 2;
    const bump = () => setP(Math.round((++done / steps) * 100));
    document.fonts.ready.then(bump);
    if (document.readyState === "complete") bump();
    else window.addEventListener("load", bump, { once: true });
    const cap = setTimeout(() => setP(100), 1500);
    return () => clearTimeout(cap);
  }, []);

  useEffect(() => {
    if (p >= 100) {
      const t = setTimeout(() => {
        setGone(true);
        announce();
      }, 300);
      return () => clearTimeout(t);
    }
  }, [p]);

  if (gone) return null;
  return (
    <div className={`loader ${p >= 100 ? "is-out" : ""}`} role="status" aria-label="טוען">
      <svg viewBox="0 0 120 150" className="loader-tag" aria-hidden="true">
        <path className="loader-string" d="M60 4 C 40 20, 80 30, 60 46" style={{ strokeDashoffset: 60 - (p / 100) * 60 }} />
        <path d="M30 62 L60 46 L90 62 L90 138 Q90 146 82 146 L38 146 Q30 146 30 138 Z" fill="var(--pink)" />
        <circle cx="60" cy="62" r="6" fill="var(--ink)" />
      </svg>
      <span className="loader-num">{p}%</span>
    </div>
  );
}
