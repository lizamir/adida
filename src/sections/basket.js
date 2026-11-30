// Basket UI: header button with a count, a side drawer, a pinned mobile CTA,
// a small "added" toast, and the welcome sheet for links a friend shared.
import { whatsappLink } from "../content/brand.js";
import { $, $$, esc } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import {
  getBasket,
  onBasket,
  addToBasket,
  removeFromBasket,
  clearBasket,
  basketWhatsApp,
  basketShareLink,
  shareLink,
  readShared,
} from "../lib/basket.js";

const BAG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>';
const SHARE =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/></svg>';
export const ICON_BAG = BAG;
export const ICON_SHARE = SHARE;

let toastTimer = 0;
/** Short confirmation at the bottom of the screen. */
export function toast(text) {
  const t = $(".toast");
  t.textContent = text;
  t.setAttribute("data-on", "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.removeAttribute("data-on"), 2600);
}

/** Adds an item and confirms. Exported for every "add to basket" button. */
export function addAndConfirm(item) {
  addToBasket(item);
  toast(`נוסף לסל: ${item.title}`);
}

export function initBasket() {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<aside class="drawer" aria-labelledby="drawer-title" hidden>
      <div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer__head">
          <h2 id="drawer-title">סל המתנות</h2>
          <button type="button" class="drawer__close" aria-label="סגירת הסל">${ICONS.close}</button>
        </header>
        <p class="drawer__lead">כל מה שאספתם נשלח לעדי בהודעת וואטסאפ אחת, והיא חוזרת אליכם עם פרטים.</p>
        <ul class="drawer__list" role="list"></ul>
        <div class="drawer__empty">
          <p>הסל עדיין ריק.</p>
          <p class="drawer__hint">מוסיפים מהחנות, מבר הכוסות, מהעבודות או מהקופסה.</p>
        </div>
        <footer class="drawer__foot">
          <a class="wa-link wa-link--block drawer__send" target="_blank" rel="noopener" href="${whatsappLink("היי עדי 🙂")}"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>שליחת הסל לעדי</span></a>
          <div class="drawer__tools">
            <button type="button" class="drawer__tool" data-share>${SHARE}<span>שלחו לחבר</span></button>
            <button type="button" class="drawer__tool" data-clear>ניקוי הסל</button>
          </div>
          <p class="price-note">מחירים בפנייה אישית, כל פריט מותאם במיוחד בשבילכם</p>
        </footer>
      </div>
    </aside>
    <div class="sticky-cta" aria-hidden="true">
      <a class="wa-link sticky-cta__wa" tabindex="-1" target="_blank" rel="noopener" href="${whatsappLink("היי עדי, הגעתי מהאתר 🙂")}"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>כתבו לעדי</span></a>
      <button type="button" class="sticky-cta__bag" tabindex="-1" aria-label="פתיחת סל המתנות">${BAG}<b class="badge" hidden></b></button>
    </div>
    <div class="toast" role="status" aria-live="polite"></div>`,
  );

  const drawer = $(".drawer");
  const list = $(".drawer__list", drawer);
  const send = $(".drawer__send", drawer);
  let opener = null;

  function render(items) {
    list.innerHTML = items
      .map(
        (i) => `<li class="drawer__item">
          ${i.img ? `<img src="${i.img}" alt="" width="64" height="80" loading="lazy">` : `<span class="drawer__thumb" aria-hidden="true">${BAG}</span>`}
          <div><b>${esc(i.title)}</b>${i.detail ? `<span>${esc(i.detail)}</span>` : ""}</div>
          <button type="button" class="drawer__remove" data-uid="${i.uid}" aria-label="הסרת ${esc(i.title)} מהסל">${ICONS.close}</button>
        </li>`,
      )
      .join("");
    drawer.toggleAttribute("data-empty", !items.length);
    send.href = basketWhatsApp(items);
    // badge on every basket button
    $$(".badge").forEach((b) => {
      b.textContent = String(items.length);
      b.hidden = !items.length;
    });
    $(".sticky-cta__wa span:last-child").textContent = items.length ? `שליחת הסל (${items.length})` : "כתבו לעדי";
    $(".sticky-cta__wa").href = items.length ? basketWhatsApp(items) : whatsappLink("היי עדי, הגעתי מהאתר 🙂");
  }

  function open() {
    opener = document.activeElement;
    drawer.hidden = false;
    document.documentElement.setAttribute("data-drawer", "");
    requestAnimationFrame(() => $(".drawer__close", drawer).focus());
  }
  function close() {
    drawer.hidden = true;
    document.documentElement.removeAttribute("data-drawer");
    opener?.focus?.();
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-basket], .sticky-cta__bag")) open();
  });
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer || e.target.closest(".drawer__close")) close();
    const rm = e.target.closest(".drawer__remove");
    if (rm) removeFromBasket(rm.dataset.uid);
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && !drawer.hidden && close());
  $("[data-clear]", drawer).addEventListener("click", () => getBasket().length && clearBasket());
  $("[data-share]", drawer).addEventListener("click", async () => {
    if (!getBasket().length) return toast("הוסיפו קודם משהו לסל");
    const r = await shareLink(basketShareLink(), "בניתי סל מתנות ב־Adida, תראו:");
    if (r === "copied") toast("הקישור הועתק, אפשר להדביק לחבר");
    if (r === "failed") toast("לא הצלחנו לשתף. נסו שוב");
  });

  onBasket(render);
  render(getBasket());

  // pinned mobile CTA: visible after the hero, hidden near the footer, the
  // gift-box send bar, and while a panel is open
  const sticky = $(".sticky-cta");
  const state = { pastHero: false, nearFooter: false };
  const sync = () => {
    const on = state.pastHero && !state.nearFooter;
    sticky.toggleAttribute("data-on", on);
    sticky.setAttribute("aria-hidden", String(!on));
    $$("a, button", sticky).forEach((el) => (el.tabIndex = on ? 0 : -1));
    document.documentElement.toggleAttribute("data-sticky-cta", on);
  };
  new IntersectionObserver(([e]) => ((state.pastHero = !e.isIntersecting), sync())).observe($("#top"));
  new IntersectionObserver(([e]) => ((state.nearFooter = e.isIntersecting), sync()), { rootMargin: "0px 0px -20% 0px" }).observe($(".footer"));

  // a friend's shared basket
  const shared = readShared();
  if (shared?.type === "basket" && Array.isArray(shared.data) && shared.data.length) showSharedBasket(shared.data);
}

/** Welcome sheet for a basket someone shared: view it, keep it, or ask Adi. */
function showSharedBasket(items) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<dialog class="gift-in" aria-labelledby="gift-in-title">
      <p class="mono">רעיון למתנה</p>
      <h2 id="gift-in-title">מישהו שלח לכם סל מתנות מ־Adida</h2>
      <ul role="list">${items.map((i) => `<li><b>${esc(i.title)}</b>${i.detail ? ` · ${esc(i.detail)}` : ""}</li>`).join("")}</ul>
      <div class="gift-in__actions">
        <a class="wa-link" target="_blank" rel="noopener" href="${basketWhatsApp(items)}"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>רוצה כזה, כתבו לעדי</span></a>
        <button type="button" class="btn btn--light" data-keep>הוספה לסל שלי</button>
      </div>
      <button type="button" class="gift-in__close" aria-label="סגירה">${ICONS.close}</button>
    </dialog>`,
  );
  const d = $(".gift-in");
  d.showModal();
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest(".gift-in__close")) d.close();
    if (e.target.closest("[data-keep]")) {
      items.forEach((i) => addToBasket(i));
      d.close();
      toast(`נוסף לסל (${items.length} פריטים)`);
    }
  });
  d.addEventListener("close", () => history.replaceState(null, "", location.pathname));
}

