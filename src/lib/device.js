// Decides whether to run the heavy WebGL scenes or show a static picture instead:
// no 3D when the visitor asked for less motion, the device looks weak, data saver
// is on, or WebGL isn't available.
import { motionAllowed } from "./motion.js";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function weakDevice() {
  const n = navigator;
  return (
    (n.deviceMemory && n.deviceMemory <= 2) ||
    (n.hardwareConcurrency && n.hardwareConcurrency <= 2) ||
    n.connection?.saveData === true
  );
}

let cached = null;
/** True when the 3D scenes should load. Evaluated once per page view. */
export function use3D() {
  if (cached === null) cached = motionAllowed() && !weakDevice() && hasWebGL();
  return cached;
}
