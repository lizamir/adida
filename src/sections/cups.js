// Cup bar: sticky Kuro-style showcase. Scrolling (or the step list) adds a design
// to the cup; the section background swaps to the next candy color.
import { CUPS_SHOW } from "../content/cups.js";
import { COLORS } from "../content/studio.js";
import { whatsappLink } from "../content/brand.js";
import { $, $$, esc, title, whenNear } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import { use3D } from "../lib/device.js";
import { ICON_BAG, addAndConfirm } from "./basket.js";

const hex = (id) => COLORS.find((c) => c.id === id)?.hex ?? "#d9a441";

export function renderCups(el) {
  const steps = CUPS_SHOW.steps.map((s) => ({
    ...s,
    design: { pattern: s.pattern, colorHex: hex(s.color), patternHex: s.patternColor ? hex(s.patternColor) : undefined, text: s.text },
  }));
  el.style.setProperty("--steps", steps.length);
  el.innerHTML = `
    <div class="cups__sticky">
      <p class="cups__big" aria-hidden="true"><span>${esc(CUPS_SHOW.bigWord)} · ${esc(CUPS_SHOW.bigWord)} · ${esc(CUPS_SHOW.bigWord)} ·</span></p>
      <div class="cups__inner">
        <div class="cups__copy">
          <p class="kicker">${esc(CUPS_SHOW.kicker)}</p>
          ${title(CUPS_SHOW)}
          <p class="cups__formula" aria-live="polite"></p>
          <a class="text-cta cups__cta" href="${whatsappLink("היי עדי, ראיתי את בר הכוסות באתר 🙂")}" target="_blank" rel="noopener">${ICONS.whatsapp}<span>להזמין כוס כזאת</span></a>
          <button type="button" class="add-btn add-btn--soft cups__add" data-add>${ICON_BAG}<span>הוספה לסל</span></button>
        </div>
        <div class="cups__stage">
          <canvas class="cups__canvas" role="img" aria-label="כוס זכוכית בתלת מימד שמשנה עיצוב"></canvas>
          <div class="cups__name"><b></b><span></span></div>
          <p class="cups__swipe" aria-hidden="true"><i>←</i> סובבו את הכוס 360° · החלקה מהירה מחליפה עיצוב <i>→</i></p>
        </div>
        <nav class="cups__steps" aria-label="סגנונות הכוס">
          <p class="cups__counter"><b>01</b><span>/ ${String(steps.length).padStart(2, "0")}</span></p>
          <ol>${steps.map((s, i) => `<li><button type="button" data-step="${i}"><i aria-hidden="true"></i>${esc(s.label)}</button></li>`).join("")}</ol>
        </nav>
      </div>
    </div>`;

  const formula = $(".cups__formula", el);
  const cta = $(".cups__cta", el);
  const name = $(".cups__name", el);
  const counter = $(".cups__counter b", el);
  const big = $(".cups__big span", el);
  const buttons = $$("[data-step]", el);
  let scene = null;
  let index = -1;

  function show(i) {
    if (i === index) return;
    index = i;
    const s = steps[i];
    el.style.setProperty("--cups-bg", s.bg);
    el.toggleAttribute("data-dark", !!s.dark);
    formula.innerHTML = s.add
      ? `<span>כוס</span><b>+</b><span class="add">${esc(s.add)}</span><b>=</b><span class="res">${esc(s.result)}</span>`
      : `<span>כוס</span><b>=</b><span class="res">${esc(s.result)}</span>`;
    $("b", name).textContent = s.result;
    $("span", name).textContent = s.caption;
    name.animate?.([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "ease-out" });
    counter.textContent = String(i + 1).padStart(2, "0");
    buttons.forEach((b, j) => b.toggleAttribute("aria-current", j === i));
    cta.href = whatsappLink(`היי עדי, ראיתי באתר את ה״${s.result}״ ואשמח לשמוע עוד 🙂`);
    scene?.setStep(s);
  }

  /** Scroll position inside the tall section → step; also slides the big word. */
  function onScroll() {
    const r = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    const p = Math.min(Math.max(-r.top / Math.max(total, 1), 0), 0.999);
    show(Math.floor(p * steps.length));
    big.style.transform = `translateX(${(p - 0.5) * 30}%)`;
  }

  /** Jumps to a step: scrolls to its slice of the tall section and shows it. */
  function goStep(i) {
    i = Math.max(0, Math.min(steps.length - 1, i));
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (total * (i + 0.5)) / steps.length, behavior: document.documentElement.hasAttribute("data-motion-off") ? "auto" : "smooth" });
    show(i);
  }
  buttons.forEach((b) => b.addEventListener("click", () => goStep(Number(b.dataset.step))));
  $("[data-add]", el).addEventListener("click", () => {
    const s = steps[index];
    addAndConfirm({ title: `כוס זכוכית · ${s.result}`, detail: s.caption, img: "images/products/cup-daisies-600.webp" });
  });

  // Swipe sideways on the cup to change the design (RTL: swipe left = next)
  const stage = $(".cups__stage", el);
  // The cup turns 360° with the finger; a long, quick swipe also moves to the next design.
  let swipe = null;
  stage.addEventListener("pointerdown", (e) => {
    swipe = { x: e.clientX, y: e.clientY, last: e.clientX, t: performance.now() };
    scene?.grab();
  });
  stage.addEventListener("pointermove", (e) => {
    if (!swipe) return;
    scene?.drag(e.clientX - swipe.last);
    swipe.last = e.clientX;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    const fast = performance.now() - swipe.t < 350;
    swipe = null;
    scene?.release();
    el.setAttribute("data-swiped", "");
    if (!fast || Math.abs(dx) < 90 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    goStep(index + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener("pointercancel", () => {
    swipe = null;
    scene?.release();
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  show(0);

  if (!use3D()) {
    // real photos of Adi's cups instead of the 3D scene
    el.setAttribute("data-static", "");
    $(".cups__canvas", el).insertAdjacentHTML(
      "afterend",
      `<img class="cups__poster" src="images/products/cup-daisies-1080.webp" width="1080" height="1440" alt="כוס זכוכית עם פרחים ירוקים, מכסה במבוק וקש זכוכית" loading="lazy" decoding="async">`,
    );
    return;
  }

  whenNear(el, async () => {
    const { createCupScene } = await import("../three/cupScene.js");
    scene = createCupScene($(".cups__canvas", el));
    scene.setStep(steps[index]);
    el.setAttribute("data-3d", "");
  });
}
