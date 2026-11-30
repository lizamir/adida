// Tiny tween helper driven by the stage loop (no extra dependency).
import { motionAllowed } from "../lib/motion.js";

const active = new Set();

export const ease = {
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

/** Animates `update(progress)` over `duration` seconds. Jumps to the end when motion is off. */
export function tween(duration, update, { easing = ease.outCubic, done } = {}) {
  if (!motionAllowed()) {
    update(1);
    done?.();
    return;
  }
  active.add({ start: performance.now(), duration, update, easing, done });
}

/** Advance all tweens by wall-clock time (robust to dropped or throttled frames). */
export function stepTweens() {
  const now = performance.now();
  active.forEach((tw) => {
    const t = Math.min((now - tw.start) / (tw.duration * 1000), 1);
    tw.update(tw.easing(t));
    if (t >= 1) {
      active.delete(tw);
      tw.done?.();
    }
  });
}

export const hasTweens = () => active.size > 0;
