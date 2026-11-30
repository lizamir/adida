// 3D gift studio: choose items, pattern, print color, text and box; send to Adi on WhatsApp.
import { STUDIO, ITEMS, PATTERNS, COLORS, BOXES } from "../content/studio.js";
import { PRICE_NOTE } from "../content/sections.js";
import { whatsappLink } from "../content/brand.js";
import { $, $$, esc, title, copyText, whenNear } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import { use3D } from "../lib/device.js";
import { ICON_BAG, addAndConfirm, toast } from "./basket.js";

/** One row in the "what goes in the box" list: index, name, add/remove mark. */
const itemRow = (o, i) =>
  `<label class="bx-item"><input type="checkbox" name="items" value="${o.id}" ${o.default ? "checked" : ""}><span class="bx-item__n">${String(i + 1).padStart(2, "0")}</span><span class="bx-item__name">${esc(o.label)}</span><span class="bx-item__mark" aria-hidden="true"></span></label>`;

/** Text option with an underline when chosen. */
const option = (group, o, checked) =>
  `<label class="bx-opt"><input type="radio" name="${group}" value="${o.id}" ${checked ? "checked" : ""}><span>${esc(o.label)}</span></label>`;

/** Small color dot with its name under it. */
const dot = (group, o, checked) =>
  `<label class="bx-dot" title="${esc(o.label)}"><input type="radio" name="${group}" value="${o.id}" ${checked ? "checked" : ""}><span style="background:${o.swatch || o.hex}"></span><em>${esc(o.label)}</em></label>`;

export function renderStudio(el) {
  el.innerHTML = `
    <div class="wrap">
      <header class="head" data-reveal>
        <p class="kicker">${esc(STUDIO.kicker)}</p>
        ${title(STUDIO)}
        <p class="lead">${esc(STUDIO.lead)}</p>
      </header>
      <div class="studio" data-reveal>
        <div class="studio__stage">
          <canvas class="studio__canvas" role="img" aria-label="הדמיה תלת ממדית של קופסת המתנה והפריטים שבחרתם"></canvas>
          <p class="studio__hint" aria-hidden="true">גררו כדי לסובב</p>
          <div class="studio__loading" aria-hidden="true"><span></span></div>
        </div>
        <form class="studio__panel bx" aria-label="בניית מתנה">
          <fieldset class="bx__group">
            <legend class="bx__label">מה נכנס לקופסה</legend>
            <div class="bx-items">${ITEMS.map(itemRow).join("")}</div>
          </fieldset>
          <fieldset class="bx__group">
            <legend class="bx__label">דוגמה</legend>
            <div class="bx-opts">${PATTERNS.map((o, i) => option("pattern", o, i === 1)).join("")}</div>
          </fieldset>
          <div class="bx__row">
            <fieldset class="bx__group">
              <legend class="bx__label">צבע ההדפס</legend>
              <div class="bx-dots">${COLORS.map((o, i) => dot("color", o, i === 0)).join("")}</div>
            </fieldset>
            <fieldset class="bx__group">
              <legend class="bx__label">צבע הקופסה</legend>
              <div class="bx-dots">${BOXES.map((o, i) => dot("box", o, i === 0)).join("")}</div>
            </fieldset>
          </div>
          <label class="bx__group bx__text">
            <span class="bx__label">שם או משפט <em class="bx__count" aria-hidden="true">3/18</em></span>
            <input name="text" maxlength="18" value="ליה" placeholder="למשל: ליה" autocomplete="off" aria-describedby="text-hint">
            <small id="text-hint" class="bx__hint" aria-live="polite">עד 18 תווים · מופיע על הפריטים ועל המכסה</small>
          </label>
          <div class="summary">
            <p class="bx__label">המתנה שלכם</p>
            <p class="summary__text" aria-live="polite"></p>
            <a class="wa-link wa-link--block" data-send href="${whatsappLink("היי עדי, בניתי מתנה באתר 🙂")}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>שולחים לעדי בוואטסאפ</span></a>
            <button type="button" class="add-btn bx-add" data-add>${ICON_BAG}<span>הוספת הקופסה לסל</span></button>
            <div class="summary__tools">
              <button type="button" class="bx-tool" data-copy>${ICONS.copy}<span>העתקת הסיכום</span></button>
              <button type="button" class="bx-tool" data-shot>${ICONS.download}<span>שמירת תמונה</span></button>
            </div>
            <p class="price-note">${esc(PRICE_NOTE)}</p>
            <p class="summary__status" role="status"></p>
          </div>
          <p class="note">${esc(STUDIO.note)}</p>
        </form>
        <div class="bx-bar" aria-hidden="true">
          <span class="bx-bar__count"></span>
          <a class="wa-link" data-send tabindex="-1" href="${whatsappLink("היי עדי, בניתי מתנה באתר 🙂")}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>שולחים לעדי בוואטסאפ</span></a>
        </div>
      </div>
    </div>`;

  const form = $(".studio__panel", el);
  const status = $(".summary__status", el);
  let scene = null;

  /** Reads the form into a plain design object. */
  function read() {
    const fd = new FormData(form);
    const color = COLORS.find((c) => c.id === fd.get("color"));
    const box = BOXES.find((b) => b.id === fd.get("box"));
    const pattern = PATTERNS.find((p) => p.id === fd.get("pattern"));
    const items = ITEMS.filter((i) => fd.getAll("items").includes(i.id));
    return { items, pattern, color, box, text: String(fd.get("text") || "").trim() };
  }

  function summaryText(d) {
    const list = d.items.length ? d.items.map((i) => i.label).join(", ") : "עוד לא נבחרו פריטים";
    return `פריטים: ${list}\nדוגמה: ${d.pattern.label} · הדפס: ${d.color.label}\nכיתוב: ${d.text || "בלי כיתוב"} · קופסה: ${d.box.label}`;
  }

  function update() {
    const d = read();
    const text = summaryText(d);
    $(".summary__text", el).textContent = text;
    // encodeURIComponent (inside whatsappLink) keeps Hebrew and line breaks intact (%0A)
    const href = whatsappLink(`היי עדי! בניתי מתנה באתר ואשמח להצעה:\n${text}`);
    el.querySelectorAll("[data-send]").forEach((a) => (a.href = href));
    const n = d.items.length;
    $(".bx-bar__count", el).textContent = n ? `${n} פריטים בקופסה` : "הקופסה ריקה";
    // live character counter for the 18-character limit
    const len = d.text.length;
    $(".bx__count", el).textContent = `${len}/18`;
    $(".bx__count", el).toggleAttribute("data-full", len >= 18);
    $("#text-hint", el).textContent =
      len >= 18 ? "הגעתם ל־18 תווים, זה המקסימום. אפשר לקצר או לבחור כינוי." : "עד 18 תווים · מופיע על הפריטים ועל המכסה";
    if (!scene) return;
    ITEMS.forEach((i) => scene.setItem(i.id, d.items.some((x) => x.id === i.id)));
    scene.setDesign({ pattern: d.pattern.id, colorHex: d.color.hex, text: d.text, boxHex: d.box.hex });
  }

  form.addEventListener("input", update);
  $("[data-add]", el).addEventListener("click", () => {
    const d = read();
    if (!d.items.length) return toast("בחרו קודם מה נכנס לקופסה");
    addAndConfirm({ title: `קופסת מתנה (${d.items.length} פריטים)`, detail: summaryText(d).replace(/\n/g, " · ") });
  });
  form.addEventListener("submit", (e) => e.preventDefault());

  $("[data-copy]", el).addEventListener("click", async () => {
    status.textContent = (await copyText(summaryText(read()))) ? "הסיכום הועתק" : "לא הצלחנו להעתיק, אפשר לסמן ולהעתיק ידנית";
  });
  $("[data-shot]", el).addEventListener("click", () => {
    if (!scene) return;
    const a = document.createElement("a");
    a.href = scene.snapshot();
    a.download = "adida-gift.png";
    a.click();
    status.textContent = "התמונה נשמרה. אפשר לצרף אותה בוואטסאפ לעדי";
  });

  // pinned send bar on phones while the builder is on screen
  const bar = $(".bx-bar", el);
  new IntersectionObserver(
    ([e]) => {
      bar.toggleAttribute("data-on", e.isIntersecting);
      bar.setAttribute("aria-hidden", String(!e.isIntersecting));
      $("a", bar).tabIndex = e.isIntersecting ? 0 : -1;
      document.documentElement.toggleAttribute("data-bx-bar", e.isIntersecting);
    },
    { threshold: 0.05 },
  ).observe(form);

  update();
  if (!use3D()) {
    el.setAttribute("data-3d", "");
    $(".studio__canvas", el).outerHTML = `<img class="studio__poster" src="images/studio-poster.webp" width="1200" height="1106" alt="קופסת מתנה פתוחה עם כוס זכוכית, בגד גוף וקליפס מוצץ" loading="lazy" decoding="async">`;
    $(".studio__hint", el).hidden = true;
    return;
  }
  whenNear(el, async () => {
    await document.fonts?.ready;
    const { createStudioScene } = await import("../three/studioScene.js");
    scene = createStudioScene($(".studio__canvas", el));
    el.setAttribute("data-3d", "");
    update();
  });
}
