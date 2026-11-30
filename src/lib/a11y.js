// Accessibility menu: stop motion, bigger text, high contrast, underline links.
import { $ } from "./dom.js";
import { ICONS } from "./icons.js";
import { motionAllowed, setMotionOff } from "./motion.js";

const OPTIONS = [
  { id: "motion", label: "עצירת אנימציות" },
  { id: "text", label: "הגדלת טקסט" },
  { id: "contrast", label: "ניגודיות גבוהה" },
  { id: "links", label: "הדגשת קישורים" },
];
const KEY = "adida-a11y";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export function initA11y() {
  const state = { ...load(), motion: !motionAllowed() };
  const root = document.createElement("div");
  root.className = "a11y";
  root.innerHTML = `
    <button class="a11y__toggle" aria-expanded="false" aria-controls="a11y-panel" aria-label="תפריט נגישות">${ICONS.access}</button>
    <div class="a11y__panel" id="a11y-panel" role="group" aria-label="הגדרות נגישות" hidden>
      ${OPTIONS.map((o) => `<label class="a11y__opt"><input type="checkbox" data-opt="${o.id}" ${state[o.id] ? "checked" : ""}> <span>${o.label}</span></label>`).join("")}
    </div>`;
  document.body.append(root);

  const btn = $(".a11y__toggle", root);
  const panel = $(".a11y__panel", root);
  const apply = () => {
    const html = document.documentElement;
    html.toggleAttribute("data-big-text", !!state.text);
    html.toggleAttribute("data-contrast", !!state.contrast);
    html.toggleAttribute("data-links", !!state.links);
    try {
      localStorage.setItem(KEY, JSON.stringify({ text: state.text, contrast: state.contrast, links: state.links }));
    } catch {
      /* ignore */
    }
  };
  apply();

  const close = () => {
    panel.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  };
  btn.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    btn.setAttribute("aria-expanded", String(!panel.hidden));
  });
  panel.addEventListener("change", (e) => {
    const id = e.target.dataset.opt;
    state[id] = e.target.checked;
    if (id === "motion") setMotionOff(state.motion);
    apply();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      close();
      btn.focus();
    }
  });
}
