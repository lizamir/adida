// Physics and geometry for the swinging-tag hero.
// Adapted from the PendulumWipeHero component Liz sent (21st.dev): a damped double
// pendulum (cord + tag turning on its eyelet) in fixed 240 Hz steps, and a wipe line
// through the pivot that splits the hero into two faces.
// Angles are radians from straight down, positive = tag to the right.

export type Swing = { a1: number; w1: number; a2: number; w2: number };
export type Pt = [number, number];

export const SWING = {
  g: 4.6,
  l1: 1,
  l2: 0.08,
  m1: 1.5,
  m2: 1,
  c1: 0.2, // air drag on the cord
  c2: 3, // friction in the eyelet: the tag's own wobble settles fast
  hand: 70, // stiffness of the hand while dragging
  lagMax: 1.05, // how far the tag may turn off the cord
  stop: 900,
  dt: 1 / 240,
};

function swingAcc(s: Swing, torque: number): [number, number] {
  const { g, l1, l2, m1, m2, c1, c2 } = SWING;
  const d = s.a1 - s.a2;
  const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
  const acc1 =
    (-g * (2 * m1 + m2) * Math.sin(s.a1) -
      m2 * g * Math.sin(s.a1 - 2 * s.a2) -
      2 * Math.sin(d) * m2 * (s.w2 * s.w2 * l2 + s.w1 * s.w1 * l1 * Math.cos(d))) /
    (l1 * den);
  const acc2 =
    (2 * Math.sin(d) * (s.w1 * s.w1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(s.a1) + s.w2 * s.w2 * l2 * m2 * Math.cos(d))) /
    (l2 * den);
  return [acc1 - c1 * s.w1 + torque, acc2 - c2 * (s.w2 - s.w1)];
}

// the tag alone, hanging from an eyelet that is being moved (a drag)
function tagAcc(s: Swing, acc1: number): number {
  const { g, l1, l2, c2 } = SWING;
  const ax = l1 * (acc1 * Math.cos(s.a1) - s.w1 * s.w1 * Math.sin(s.a1));
  const ay = l1 * (acc1 * Math.sin(s.a1) + s.w1 * s.w1 * Math.cos(s.a1));
  return -((g + ay) * Math.sin(s.a2) + ax * Math.cos(s.a2)) / l2 - c2 * (s.w2 - s.w1);
}

/** One fixed step (semi-implicit Euler). Free unless a drag target is given. */
export function stepSwing(s: Swing, torque: number, dragTo: number | null): void {
  const dt = SWING.dt;
  let acc1: number, acc2: number;
  if (dragTo === null) {
    [acc1, acc2] = swingAcc(s, torque);
  } else {
    acc1 = SWING.hand * (dragTo - s.a1) - 2 * Math.sqrt(SWING.hand) * s.w1;
    acc2 = tagAcc(s, acc1);
  }
  const lag = s.a2 - s.a1;
  const over = Math.abs(lag) - SWING.lagMax;
  if (over > 0) acc2 -= Math.sign(lag) * (SWING.stop * over + 14 * Math.abs(s.w2 - s.w1));
  s.w1 += acc1 * dt;
  s.w2 += acc2 * dt;
  const lim = 1.25;
  if (s.a1 > lim && s.w1 > 0) s.w1 *= 0.9;
  if (s.a1 < -lim && s.w1 < 0) s.w1 *= 0.9;
  s.a1 += s.w1 * dt;
  s.a2 += s.w2 * dt;
}

function amplitudeOf(s: Swing): number {
  const w0sq = SWING.g / (SWING.l1 + SWING.l2);
  const e = (s.w1 * s.w1) / (2 * w0sq) + (1 - Math.cos(s.a1));
  return Math.acos(Math.max(-1, 1 - e));
}

/** Pumping torque that steers the swing toward a target amplitude (idle autoplay). */
export function pumpTorque(s: Swing, target: number): number {
  const err = target - amplitudeOf(s);
  const k = Math.max(-0.7, Math.min(0.9, 9 * err));
  return (k * s.w1) / (Math.abs(s.w1) + 0.25);
}

export function angleFrom(p: Pt, x: Pt): number {
  return Math.atan2(x[0] - p[0], x[1] - p[1]);
}

/** The part of a w x h box on the right of the wipe line, as a polygon. */
export function rightOfLine(p: Pt, a: number, w: number, h: number): Pt[] {
  const c = Math.cos(a), s = Math.sin(a);
  const f = (q: Pt) => (q[0] - p[0]) * c - (q[1] - p[1]) * s;
  const box: Pt[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const out: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const A = box[i], B = box[(i + 1) % 4];
    const fa = f(A), fb = f(B);
    if (fa >= 0) out.push(A);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
    }
  }
  return out;
}

/** Angular span of a rectangle as seen from the pivot. */
export function spanOf(p: Pt, x0: number, y0: number, x1: number, y1: number): [number, number] {
  const as = [angleFrom(p, [x0, y0]), angleFrom(p, [x1, y0]), angleFrom(p, [x1, y1]), angleFrom(p, [x0, y1])];
  return [Math.min(...as), Math.max(...as)];
}

/** Which face is fully hidden over the headline zone right now ("L" left of the line). */
export function hiddenSide(a: number, span: [number, number]): "L" | "R" | null {
  if (a < span[0]) return "L";
  if (a > span[1]) return "R";
  return null;
}

/** The cord pays out from 55% to full length with a springy landing. */
export function dropIn(t: number) {
  const u = Math.max(0, t - 0.15);
  if (u <= 0) return 0.55;
  const k = 1 - Math.exp(-5.2 * u) * Math.cos(7.5 * u);
  return 0.55 + 0.45 * Math.min(1.04, k);
}
