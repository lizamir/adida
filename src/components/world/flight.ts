// The camera of the home page. One number, t, runs with the scroll:
//   0 to OPEN: the ribbon slides off and the two doors of the gift open
//   then every room is held for HOLD and flown through for DIVE, straight into the next window.
// All rooms share one axis (50% / 46%), where scripts/make-world.mjs put the centre of each window.
export const OPEN = 1.35, HOLD = 0.85, DIVE = 1, STEP = HOLD + DIVE;
export const AXIS = { x: 0.5, y: 0.46 };
export const total = (rooms: number) => OPEN + rooms * STEP;
export const roomAt = (i: number) => OPEN + i * STEP; // the moment room i fills the screen

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (v: number) => v * v * (3 - 2 * v);

const FAR = 0.66; // how small the next room looks through a window that has not grown yet

/** How large each room is right now. `through[i]`: the scale at which room i's window leaves the screen.
 *  `cover[i]`: the smallest next room that still fills window i (when room i is at scale 1). */
export function scales(t: number, through: number[], cover: number[]) {
  const out: number[] = [];
  let far = 1; // the product of everything still between the camera and this room
  through.forEach((k, i) => {
    const u = t - roomAt(i);
    if (u <= 0) {
      // still ahead: grows as the room before it is flown through (or as the doors open)
      if (i > 0) {
        const e = smooth(ramp(t, roomAt(i) - DIVE, roomAt(i))), front = out[i - 1] / far; // the wall in front of it
        far *= Math.min(1, Math.max(Math.pow(FAR, 1 - e), cover[i - 1] * front * 1.03));
      }
      out.push(far);
    } else {
      const drift = 1 + 0.05 * clamp(u / HOLD); // never quite still
      out.push(drift * Math.pow(k / 1.05, smooth(ramp(u, HOLD, STEP))));
    }
  });
  return out;
}
