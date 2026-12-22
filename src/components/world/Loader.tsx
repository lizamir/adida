"use client";
// The loader is the first window of the journey: a satin thread runs around a circle while the pictures
// really load, then the circle opens onto the gift. At least 1.2s, never more than 3.5s. Not shown with
// reduced motion or when the page opens further down.
import { useEffect, useRef, useState } from "react";

export function Loader() {
  const el = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"run" | "open" | "off">("run");
  useEffect(() => {
    let raf = 0, ready = 0, shown = 0, last = performance.now(), out = 0;
    const t0 = last;
    const skip = scrollY > 40 || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait: Promise<unknown>[] = [document.fonts.ready, ...["bow", "linen", "ribbon-top"].map((n) => { const i = new Image(); i.src = `${process.env.NEXT_PUBLIC_BASE ?? ""}/img/world/${n}.webp`; return i.decode().catch(() => null); })];
    const pic = document.querySelector<HTMLImageElement>(".rm-pic");
    if (pic) wait.push(pic.decode().catch(() => null));
    wait.forEach((p) => p.then(() => (ready += 1 / wait.length)));
    const tick = (now: number) => {
      const age = Math.max(0, now - t0), dt = Math.max(0, now - last) / 1000;
      last = now;
      const goal = skip || age > 3500 ? 1 : Math.min(ready, age / 1200);
      shown += (goal - shown) * (1 - Math.exp(-dt * 9));
      if (shown > 0.985 || skip || age > 4200) {
        el.current?.style.setProperty("--p", "1");
        setPhase("open");
        document.documentElement.dataset.loaded = "1";
        out = window.setTimeout(() => setPhase("off"), skip ? 0 : 1100);
        return;
      }
      el.current?.style.setProperty("--p", shown.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(out);
    };
  }, []);
  if (phase === "off") return null;
  return (
    <div ref={el} className={`ld is-${phase}`} role="status">
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" /><circle className="ld-run" cx="100" cy="100" r="92" pathLength="1" /></svg>
      <span aria-hidden="true">ADIDA</span>
      <span className="sr-only">האתר נטען</span>
    </div>
  );
}
