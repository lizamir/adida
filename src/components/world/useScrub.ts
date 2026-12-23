"use client";
// One loop for the pinned scenes: follows the scroll softly and sleeps when nothing moves.
import { useEffect, type RefObject } from "react";
import { ramp } from "./flight";

export type Tick = { g: number; dt: number; H: number };
/** Calls `paint` with g: how far the scene has run, 0 to 1. `lead`: how many screens before the pin it starts.
 *  Return true from `paint` to get another frame (something is still swinging). Returns `wake` through `ref`. */
export function useScrub(section: RefObject<HTMLElement | null>, paint: (t: Tick) => boolean | void, lead = 0, wakeRef?: RefObject<() => void>) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = section.current!;
    let raf = 0, g = -1, last = 0;
    const frame = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect(), H = el.firstElementChild!.clientHeight || innerHeight;
      const goal = ramp(-r.top, -H * lead, Math.max(1, r.height - H));
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      g = g < 0 ? goal : g + (goal - g) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - g) < 0.0004) g = goal;
      const more = paint({ g, dt, H });
      if (g !== goal || (more && r.top < innerHeight && r.bottom > 0)) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    if (wakeRef) wakeRef.current = wake;
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      cancelAnimationFrame(raf);
    };
    // the painters are stable for the life of the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
