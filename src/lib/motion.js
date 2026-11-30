// Single source of truth for "is motion allowed": OS setting + the in-page switch.
const media = window.matchMedia("(prefers-reduced-motion: reduce)");
const listeners = new Set();
const KEY = "adida-motion-off";

function readSwitch() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let userOff = readSwitch();

export const motionAllowed = () => !media.matches && !userOff;

export function setMotionOff(off) {
  userOff = off;
  try {
    localStorage.setItem(KEY, off ? "1" : "0");
  } catch {
    /* storage blocked: keep in memory only */
  }
  document.documentElement.toggleAttribute("data-motion-off", !motionAllowed());
  listeners.forEach((cb) => cb());
}

export const onMotionChange = (cb) => listeners.add(cb);

media.addEventListener("change", () => setMotionOff(userOff));
document.documentElement.toggleAttribute("data-motion-off", !motionAllowed());
