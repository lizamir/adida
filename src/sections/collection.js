// "Gift with a name": draggable arc carousel of real work (momentum + snapping),
// caption with prev/next under the center card, and a detail dialog.
import { PRODUCTS } from "../content/products.js";
import { COLLECTION, PRICE_NOTE } from "../content/sections.js";
import { REAL_ORDERS, whatsappLink } from "../content/brand.js";
import { $, $$, esc, title } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import { ICON_BAG, addAndConfirm } from "./basket.js";
import { motionAllowed } from "../lib/motion.js";

const img = (p, sizes = "(max-width: 700px) 70vw, 300px", lazy = true) =>
  `<img src="images/products/${p.image}-600.webp" srcset="images/products/${p.image}-600.webp 600w, images/products/${p.image}-1080.webp 1080w" sizes="${sizes}" width="600" height="800" alt="${esc(p.title)}" ${lazy ? 'loading="lazy"' : ""} decoding="async" draggable="false">`;

const ask = (p) => whatsappLink(`היי עדי, ראיתי באתר את ״${p.title}״ ואשמח לשמוע עוד 🙂`);

export function renderCollection(el) {
  el.innerHTML = `
    <div class="wrap">
      <header class="head head--center" data-reveal>
        <p class="kicker">${esc(COLLECTION.kicker)}</p>
        ${title(COLLECTION)}
        <p class="lead">${esc(COLLECTION.lead)}</p>
      </header>
    </div>
    <div class="arc" role="region" aria-roledescription="קרוסלה" aria-label="עבודות של עדי" tabindex="0">
      <div class="arc__track">
        ${PRODUCTS.map((p, i) => `<button type="button" class="arc__card" data-i="${i}" aria-label="${esc(p.title)}" tabindex="-1">${img(p)}</button>`).join("")}
      </div>
    </div>
    <div class="arc__caption" aria-live="polite">
      <button type="button" class="round-btn arc__prev" aria-label="הקודם">${ICONS.arrowRight}</button>
      <div class="arc__text">
        <h3 class="arc__title"></h3>
        <p class="arc__meta"></p>
        <button type="button" class="text-cta arc__more">לפרטים והזמנה</button>
      </div>
      <button type="button" class="round-btn arc__next" aria-label="הבא">${ICONS.arrowLeft}</button>
    </div>
    ${
      REAL_ORDERS.length
        ? `<div class="wrap orders"><h3 class="orders__title">הזמנות אמיתיות שיצאו מהשולחן של עדי</h3><ul class="orders__grid" role="list">${REAL_ORDERS.map((o) => `<li><img src="${o.src}" alt="${esc(o.alt)}" width="600" height="600" loading="lazy" decoding="async"></li>`).join("")}</ul></div>`
        : ""
    }
    <dialog class="pdialog" aria-labelledby="pd-title"><div class="pd"></div></dialog>`;

  const arc = $(".arc", el);
  const cards = $$(".arc__card", el);
  const n = cards.length;
  let pos = 0; // fractional index of the card in the center
  let target = 0;
  let velocity = 0;
  let drag = null;
  let shown = -1;

  /** Shortest circular distance from the center for card i. */
  const offset = (i) => {
    let d = i - pos;
    d = ((d % n) + n * 1.5) % n - n / 2;
    return d;
  };

  function layout() {
    const w = arc.clientWidth;
    const cardW = cards[0].offsetWidth;
    const gap = Math.min(cardW * 1.08, w * 0.3);
    cards.forEach((c, i) => {
      const d = offset(i);
      const a = Math.abs(d);
      // RTL: the next card sits to the left
      const x = -d * gap;
      const y = a * a * 14 + a * 10;
      const rot = -d * 7;
      const s = 1 - Math.min(a, 3) * 0.06;
      c.style.transform = `translate(calc(-50% + ${x}px), ${y}px) rotate(${rot}deg) scale(${s})`;
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.opacity = a > 3.2 ? "0" : String(1 - Math.max(0, a - 2.2) * 0.8);
      c.style.setProperty("--shade", String(Math.min(a * 0.18, 0.5)));
    });
    const center = ((Math.round(pos) % n) + n) % n;
    if (center !== shown) {
      shown = center;
      const p = PRODUCTS[center];
      $(".arc__title", el).textContent = p.title;
      $(".arc__meta", el).textContent = `${p.label} · ${p.caption}`;
      cards.forEach((c, i) => c.toggleAttribute("aria-current", i === center));
    }
  }

  /** Spring toward the target index; momentum after a drag. */
  function tick() {
    if (!drag) {
      if (Math.abs(velocity) > 0.002) {
        target = pos + velocity * 6;
        velocity = 0;
        target = Math.round(target);
      }
      const k = motionAllowed() ? 0.14 : 1;
      pos += (target - pos) * k;
      if (Math.abs(target - pos) < 0.001) pos = target;
    }
    layout();
    requestAnimationFrame(tick);
  }

  function go(step) {
    target = Math.round(target) + step;
  }

  // drag with momentum
  arc.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, pos, last: e.clientX, t: performance.now(), moved: false };
    arc.setPointerCapture(e.pointerId);
  });
  arc.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const gap = cards[0].offsetWidth * 1.08;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    pos = drag.pos + dx / gap; // RTL: dragging right brings the next card
    const now = performance.now();
    velocity = ((e.clientX - drag.last) / gap) / Math.max(now - drag.t, 1) * 16;
    drag.last = e.clientX;
    drag.t = now;
  });
  const end = (e) => {
    if (!drag) return;
    const wasClick = !drag.moved;
    drag = null;
    target = Math.round(pos + velocity * 6);
    velocity = 0;
    if (wasClick) {
      const card = e.target.closest?.(".arc__card");
      if (card) {
        const i = Number(card.dataset.i);
        if (i === shown) openDialog(i);
        else target = Math.round(pos + offset(i));
      }
    }
  };
  arc.addEventListener("pointerup", end);
  arc.addEventListener("pointercancel", end);
  arc.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(1);
    if (e.key === "ArrowRight") go(-1);
    if (e.key === "Enter") openDialog(shown);
  });
  $(".arc__next", el).addEventListener("click", () => go(1));
  $(".arc__prev", el).addEventListener("click", () => go(-1));
  $(".arc__more", el).addEventListener("click", () => openDialog(shown));

  // dialog
  const dialog = $(".pdialog", el);
  let opener = null;
  function openDialog(i) {
    const p = PRODUCTS[i];
    opener = document.activeElement;
    $(".pd", dialog).innerHTML = `
      <button type="button" class="pd__close" aria-label="סגירה">${ICONS.close}</button>
      <div class="pd__media">${img(p, "(max-width: 800px) 92vw, 46vw", false)}</div>
      <div class="pd__body">
        <p class="mono">${esc(p.label)}</p>
        <h3 id="pd-title" class="pd__title">${esc(p.title)}</h3>
        <p class="pd__text">${esc(p.long)}</p>
        <p class="mono pd__label">מה אפשר להתאים</p>
        <ul class="pd__tags">${p.custom.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        <div class="pd__actions">
          <a class="wa-link" href="${ask(p)}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>אני רוצה כזה</span></a>
          <button type="button" class="add-btn" data-add>${ICON_BAG}<span>הוספה לסל</span></button>
        </div>
        <p class="price-note">${esc(PRICE_NOTE)}</p>
      </div>`;
    $("[data-add]", dialog).addEventListener("click", () => {
      addAndConfirm({ title: p.title, detail: "כמו בתמונה או בהתאמה אישית", img: `images/products/${p.image}-600.webp` });
      dialog.close();
    });
    dialog.showModal();
    $(".pd__close", dialog).focus();
  }
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest(".pd__close, [data-close]")) dialog.close();
  });
  dialog.addEventListener("close", () => opener?.focus());
  document.addEventListener("adida:open-product", (e) => {
    const i = PRODUCTS.findIndex((p) => p.id === e.detail);
    if (i >= 0) openDialog(i);
  });

  layout();
  requestAnimationFrame(tick);
}
