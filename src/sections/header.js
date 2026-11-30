// Fixed header: links on the start side, centered logo, "talk to Adi" pill on the end side.
import { whatsappLink } from "../content/brand.js";
import { $, $$ } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import { logoSvg } from "../lib/logo.js";
import { ICON_BAG } from "./basket.js";

const NAV = [
  { href: "#collection", label: "קטלוג" },
  { href: "#studio", label: "קופסת מתנה" },
  { href: "#how", label: "איך זה עובד" },
  { href: "#faq", label: "שאלות" },
];

export function renderHeader(el) {
  el.innerHTML = `
    <div class="header__bar">
      <nav class="header__nav" aria-label="ניווט ראשי">
        ${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join("")}
      </nav>
      <button class="menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="תפריט"><span></span><span></span></button>
      <a class="header__logo" href="#top" aria-label="ADIDA GIFT STUDIO, לראש העמוד">${logoSvg()}</a>
      <div class="header__end">
      <button type="button" class="basket-btn" data-open-basket aria-label="סל המתנות">${ICON_BAG}<b class="badge" hidden></b></button>
      <a class="pill-cta header__cta" aria-label="דברו עם עדי בוואטסאפ" href="${whatsappLink("היי עדי, הגעתי מהאתר 🙂")}" target="_blank" rel="noopener"><span class="pill-cta__icon">${ICONS.whatsapp}</span><span class="pill-cta__label">דברו עם עדי</span></a>
      </div>
    </div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="ניווט בנייד" hidden>
      ${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join("")}
    </nav>`;

  const hero = document.querySelector("#top");
  const onScroll = () => el.toggleAttribute("data-solid", window.scrollY > (hero?.offsetHeight ?? 600) - 80);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const btn = $(".menu-btn", el);
  const mobile = $(".mobile-nav", el);
  const setOpen = (open) => {
    mobile.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => setOpen(mobile.hidden));
  $$("a", mobile).forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && !mobile.hidden && (setOpen(false), btn.focus()));
}
