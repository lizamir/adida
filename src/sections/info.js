// Process (pink), moments (paint splats), FAQ, contact + footer with the giant wordmark.
import { PROCESS, MOMENTS, FAQ, PRICE_NOTE, FINDER } from "../content/sections.js";
import { ICON_BAG, addAndConfirm } from "./basket.js";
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
      ? `<div class="mo-tile mo-tile--photo"><img src="images/products/${t.p.image}-600.webp" alt="" width="600" height="800" loading="lazy" decoding="async"></div>`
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
      <h2 class="title">${esc(FINDER.title)}</h2>
      <p class="lead">${esc(FINDER.lead)}</p>
      <div class="finder" role="radiogroup" aria-label="${esc(FINDER.title)}">
        ${FINDER.options.map((o, i) => `<button type="button" class="finder__opt" role="radio" aria-checked="${i === 0}" data-who="${o.id}">${esc(o.label)}</button>`).join("")}
      </div>
      <ul class="finder__results" role="list" aria-live="polite"></ul>
    </div>`;

  // gift finder: one tap shows the fitting pieces, each with details and add-to-basket
  const results = el.querySelector(".finder__results");
  const showFor = (id) => {
    const opt = FINDER.options.find((o) => o.id === id);
    el.querySelectorAll(".finder__opt").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.who === id)));
    results.innerHTML = opt.products
      .map((pid) => PRODUCTS.find((p) => p.id === pid))
      .map(
        (p) => `<li class="finder__item">
          <img src="images/products/${p.image}-600.webp" alt="" width="48" height="60" loading="lazy">
          <button type="button" class="finder__name" data-open-product="${p.id}">${esc(p.title)}</button>
          <button type="button" class="finder__add" data-add="${p.id}" aria-label="הוספת ${esc(p.title)} לסל">${ICON_BAG}</button>
        </li>`,
      )
      .join("");
  };
  el.addEventListener("click", (e) => {
    const who = e.target.closest(".finder__opt");
    if (who) showFor(who.dataset.who);
    const add = e.target.closest("[data-add]");
    if (add) {
      const p = PRODUCTS.find((x) => x.id === add.dataset.add);
      addAndConfirm({ title: p.title, detail: "כמו בתמונה או בהתאמה אישית", img: `images/products/${p.image}-600.webp` });
    }
    const name = e.target.closest("[data-open-product]");
    if (name) document.dispatchEvent(new CustomEvent("adida:open-product", { detail: name.dataset.openProduct }));
  });
  showFor(FINDER.options[0].id);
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
          <div><dt>איסוף / משלוח</dt><dd>${esc(BRAND.delivery)}</dd></div>
          ${BRAND.instagram ? `<div><dt>אינסטגרם</dt><dd><a href="${BRAND.instagram}" target="_blank" rel="noopener">לעמוד של Adida</a></dd></div>` : ""}
        </dl>
        <div class="foot__btns">
          <a class="wa-link" href="${whatsappLink("היי עדי, הגעתי מהאתר ויש לי רעיון למתנה 🙂")}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>כתבו לעדי</span></a>
          <a class="btn btn--light" href="tel:+${BRAND.phoneIntl}">${ICONS.phone}<span>התקשרו</span></a>
        </div>
        <p class="price-note">${esc(PRICE_NOTE)}</p>
      </div>
      <figure class="foot__media" data-reveal>
        <img src="images/adi-brand-1080.webp" srcset="images/adi-brand-600.webp 600w, images/adi-brand-1080.webp 1080w" sizes="(max-width: 900px) 92vw, 46vw" width="1080" height="1350" alt="עדי, היוצרת של Adida" loading="lazy" decoding="async">
        <figcaption>עדי, היוצרת של Adida</figcaption>
      </figure>
    </div>
    <div class="wrap foot__bar">
      <a class="footer__logo" href="#top" aria-label="ADIDA GIFT STUDIO, לראש העמוד">${logoSvg()}</a>
      <nav aria-label="קישורים בתחתית"><a href="#top">החנות</a><a href="#collection">עבודות</a><a href="#studio">קופסת מתנה</a><a href="#faq">שאלות</a></nav>
      <p>© ${new Date().getFullYear()} Adida · התמונות עובדו לרקע סטודיו, ההדמיות להמחשה</p>
      <p class="foot__credit">עיצוב ופיתוח: <a href="https://lizhajage.co.il" target="_blank" rel="noopener">Liz Code &amp; Color</a></p>
    </div>
    <div class="footer__giant" aria-hidden="true" data-word="ADIDA"></div>`;
}
