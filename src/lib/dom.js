// Small DOM helpers.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Escapes text before putting it into a template string. */
export function esc(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** Renders a big condensed title whose accent words are in the highlight color. */
export function title({ titleStart = "", titleAccent = "", titleEnd = "" }, tag = "h2") {
  return `<${tag} class="title">${esc(titleStart)} <em class="hl">${esc(titleAccent)}</em>${titleEnd ? " " + esc(titleEnd) : ""}</${tag}>`;
}

/** Copies text and returns whether it worked. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Lazy-runs `cb` once the element is near the viewport. */
export function whenNear(el, cb, margin = "300px") {
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        cb();
      }
    },
    { rootMargin: margin },
  );
  io.observe(el);
}
