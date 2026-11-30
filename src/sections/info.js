// Process (pink), moments (paint splats), FAQ, contact + footer with the giant wordmark.
import { PROCESS, MOMENTS, FAQ } from "../content/sections.js";
import { BRAND, ABOUT, whatsappLink } from "../content/brand.js";
import { esc, title } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import { logoSvg } from "../lib/logo.js";
import { PRODUCTS } from "../content/products.js";

export function renderProcess(el) {
  el.innerHTML = `
    <div class="wrap process">
      <header class="head" data-reveal>
        <p class="kicker">${esc(PROCESS.kicker)}</p>
        ${title(PROCESS)}
        <p class="lead">${esc(PROCESS.lead)}</p>
        <a class="btn btn--pink" href="${whatsappLink("היי עדי, אשמח להתחיל הזמנה 🙂")}" target="_blank" rel="noopener">מתחילים</a>
      </header>
      <ol class="stats" role="list">
        ${PROCESS.steps
          .map(
            (s, i) => `
          <li class="stat" data-reveal style="--i:${i}">
            <span class="stat__n">${s.n}</span>
            <div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>
          </li>`,
          )
          .join("")}
      </ol>
    </div>`;
}

/** Columns of tiles drifting up/down behind a central arch (hero-style). */
export function renderMoments(el) {
  const photos = PRODUCTS.map((p) => ({ type: "photo", p }));
  const tags = MOMENTS.items.map((m) => ({ type: "tag", m }));
  // interleave photos and occasion tiles into 5 columns
  const pool = [];
  for (let i = 0; i < Math.max(photos.length, tags.length); i++) {
    if (photos[i]) pool.push(photos[i]);
    if (tags[i]) pool.push(tags[i]);
  }
  const tile = (t) =>
    t.type === "photo"
      ? `<div class="mo-tile mo-tile--photo"><img src="images/products/${t.p.image}-600.webp" alt="" loading="lazy" decoding="async"></div>`
      : `<div class="mo-tile mo-tile--tag" style="--bg:${t.m.color};--fg:${t.m.ink}"><b>${esc(t.m.title)}</b><span>${esc(t.m.text)}</span></div>`;
  const cols = Array.from({ length: 5 }, (_, c) => Array.from({ length: 5 }, (_, k) => pool[(c * 3 + k * 2) % pool.length]));
  el.innerHTML = `
    <div class="mo" aria-hidden="true">
      ${cols
        .map(
          (col, c) => `
        <div class="mo__col" style="--dur:${38 + c * 7}s;--dir:${c % 2 ? "reverse" : "normal"}">
          <div class="mo__strip">${[...col, ...col].map(tile).join("")}</div>
        </div>`,
        )
        .join("")}
    </div>
    <div class="mo__arch" data-reveal>
      <p class="kicker">${esc(MOMENTS.kicker)}</p>
      ${title(MOMENTS)}
      <p class="lead">לידה, יום הולדת, תודה לגננת, חברה שמגיע לה משהו יפה, או פשוט לעצמכם. לכל רגע יש מתנה עם שם.</p>
      <a class="btn btn--dark" href="#studio">לבנות קופסה</a>
    </div>`;
}

export function renderFaq(el) {
  el.innerHTML = `
    <div class="wrap wrap--narrow">
      <header class="head head--center" data-reveal>
        <p class="kicker">${esc(FAQ.kicker)}</p>
        ${title(FAQ)}
      </header>
      <div class="faq">
        ${FAQ.items.map((f) => `<details class="faq__item"><summary>${esc(f.q)}<span class="faq__icon" aria-hidden="true">${ICONS.plus}</span></summary><p>${esc(f.a)}</p></details>`).join("")}
      </div>
    </div>`;
}

/** Footer: contact card (who, where, how to reach) + photo carousel, then the giant wordmark. */
export function renderFooter(el) {
  const slides = [
    { src: "images/adi-portrait-900.webp", label: "עדי, היוצרת של Adida", alt: "עדי, היוצרת של Adida" },
    { src: "images/products/bundle-little-miss-1080.webp", label: "חבילת לידה", alt: "חבילת לידה של Adida" },
    { src: "images/products/tote-gold-1080.webp", label: "תיק בד בזהב", alt: "תיק בד עם צללית בזהב" },
  ];
  el.innerHTML = `
    <div class="wrap foot" id="contact">
      <div class="foot__card" data-reveal>
        <p class="kicker">${esc(ABOUT.kicker)}</p>
        <h2 class="foot__title">${esc(ABOUT.title)} <em class="hl">${esc(ABOUT.titleAccent)}</em></h2>
        <p class="foot__about">${esc(ABOUT.text)}</p>
        <dl class="foot__rows">
          <div><dt>איפה</dt><dd>${esc(BRAND.area)}</dd></div>
          <div><dt>וואטסאפ</dt><dd><a href="${whatsappLink("היי עדי 🙂")}" target="_blank" rel="noopener" dir="ltr">${BRAND.phoneDisplay}</a></dd></div>
          <div><dt>מייל</dt><dd><a href="mailto:${BRAND.email}" dir="ltr">${BRAND.email}</a></dd></div>
          <div><dt>מסירה</dt><dd>בתיאום אישי</dd></div>
        </dl>
        <div class="foot__btns">
          <a class="wa-link" href="${whatsappLink("היי עדי, הגעתי מהאתר ויש לי רעיון למתנה 🙂")}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>כתבו לעדי</span></a>
          <a class="btn btn--light" href="tel:+${BRAND.phoneIntl}">${ICONS.phone}<span>התקשרו</span></a>
        </div>
      </div>
      <div class="foot__media" data-reveal>
        ${slides.map((sl, i) => `<figure class="foot__slide" ${i ? "" : "data-on"}><img src="${sl.src}" alt="${esc(sl.alt)}" ${i ? 'loading="lazy"' : ""} decoding="async"><figcaption>${esc(sl.label)}</figcaption></figure>`).join("")}
        <div class="foot__dots">${slides.map((_, i) => `<button type="button" aria-label="תמונה ${i + 1}" ${i ? "" : 'aria-current="true"'} data-slide="${i}"></button>`).join("")}</div>
      </div>
    </div>
    <div class="wrap foot__bar">
      <a class="footer__logo" href="#top" aria-label="Adida, לראש העמוד">${logoSvg()}</a>
      <nav aria-label="קישורים בתחתית"><a href="#top">החנות</a><a href="#collection">עבודות</a><a href="#studio">קופסת מתנה</a><a href="#faq">שאלות</a></nav>
      <p>© ${new Date().getFullYear()} Adida · התמונות עובדו לרקע סטודיו, ההדמיות להמחשה</p>
    </div>
    <p class="footer__giant" aria-hidden="true">ADIDA</p>`;

  // gentle auto-advancing photo carousel with dots
  const slidesEl = [...el.querySelectorAll(".foot__slide")];
  const dots = [...el.querySelectorAll("[data-slide]")];
  let i = 0;
  const show = (n) => {
    i = (n + slidesEl.length) % slidesEl.length;
    slidesEl.forEach((s, k) => s.toggleAttribute("data-on", k === i));
    dots.forEach((d, k) => d.toggleAttribute("aria-current", k === i));
  };
  dots.forEach((d) => d.addEventListener("click", () => show(Number(d.dataset.slide))));
  // Adi's photo is seen first: autoplay starts only once the footer is on screen, after a pause
  let timer = 0;
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (!e.isIntersecting) return show(0);
    timer = setTimeout(function next() {
      if (!document.documentElement.hasAttribute("data-motion-off")) show(i + 1);
      timer = setTimeout(next, 5000);
    }, 7000);
  }, { threshold: 0.4 }).observe(el.querySelector(".foot__media"));
}
