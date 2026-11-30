// Hero: the 3D store. Tab bar turns to a department; clicking an item opens the
// live redesign panel (pattern, color, name) that ends in a WhatsApp message to Adi.
import { TABS, KINDS, STORE_COPY } from "../content/store.js";
import { PATTERNS, COLORS } from "../content/studio.js";
import { whatsappLink } from "../content/brand.js";
import { PRICE_NOTE } from "../content/sections.js";
import { $, $$, esc } from "../lib/dom.js";
import { ICONS } from "../lib/icons.js";
import { use3D } from "../lib/device.js";
import { giftShareLink, shareLink, readShared } from "../lib/basket.js";
import { ICON_BAG, ICON_SHARE, addAndConfirm, toast } from "./basket.js";
import { drawPattern, makeCanvas } from "../three/textures/patterns.js";

/** Tiny live preview of a print pattern, used as the pill icon. */
function patternPreview(id) {
  const [c, ctx] = makeCanvas(96, 96);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 96, 96);
  drawPattern(ctx, id === "none" ? "stars" : id, "#17110f", 96, 96, { density: 2, scale: 1.1, seed: 2 });
  if (id === "none") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 96, 96);
    ctx.strokeStyle = "#17110f";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(20, 76);
    ctx.lineTo(76, 20);
    ctx.stroke();
  }
  return c.toDataURL();
}

export function renderStore(el) {
  const painted = el.querySelector(".store__poster");
  // append (not replace) so the still image painted by index.html stays untouched
  el.insertAdjacentHTML("beforeend", `
    <canvas class="store__canvas" role="img" aria-label="חנות תלת ממדית של Adida. משתמשים בלשוניות למטה כדי לעבור בין מחלקות"></canvas>
    <div class="store__loading" aria-hidden="true"><span></span></div>
    <div class="store__label" aria-hidden="true"><b></b><span></span></div>
    <h1 class="sr-only">Adida · מתנות ממותגות בעבודת יד: חבילות לידה, כוסות, תיקים ומתנות לבית עם שם ועיצוב אישי</h1>
    <nav class="tabbar" aria-label="מחלקות בחנות">
      ${TABS.map((t, i) => `<button type="button" data-tab="${t.id}" ${i === 0 ? 'aria-current="true"' : ""}>${esc(t.label)}</button>`).join("")}
      <button type="button" class="tabbar__help" aria-label="איך זה עובד" aria-expanded="false" aria-controls="store-help">?</button>
    </nav>
    <button type="button" class="store__arrow store__arrow--prev" aria-label="לקיר הקודם">${ICONS.arrowRight}</button>
    <button type="button" class="store__arrow store__arrow--next" aria-label="לקיר הבא">${ICONS.arrowLeft}</button>
    <p class="store__hint" aria-hidden="true">גררו כדי להסתובב בחנות</p>
    <div class="store__help" id="store-help" role="note" hidden><p>${esc(STORE_COPY.help)}</p></div>
    <div class="store__intro">
      <p>מתנות בעבודת יד עם שם, בעיצוב אישי</p>
      <a class="wa-link" href="${whatsappLink("היי עדי, הגעתי מהאתר 🙂")}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>כתבו לעדי</span></a>
    </div>
    <p class="store__note">${esc(STORE_COPY.note)}</p>
    <a class="store__down" href="#collection">לקטלוג המלא <span aria-hidden="true">↓</span></a>
    <aside class="customizer" aria-labelledby="cz-title" hidden>
      <header class="cz__head">
        <p class="mono">מעצבים מחדש</p>
        <h2 id="cz-title" class="cz__title"></h2>
        <p class="cz__caption"></p>
        <button type="button" class="cz__close" aria-label="סגירה">${ICONS.close}</button>
      </header>
      <form class="cz__form">
        <fieldset class="cz__group"><legend class="cz__label"><span>01</span>דוגמה</legend>
          <div class="cz__patterns">${PATTERNS.map((p) => `<label class="cz-pattern"><input type="radio" name="pattern" value="${p.id}"><span><i style="background-image:url(${patternPreview(p.id)})"></i>${esc(p.label)}</span></label>`).join("")}</div>
        </fieldset>
        <fieldset class="cz__group"><legend class="cz__label"><span>02</span>צבע הדפס</legend>
          <div class="cz__colors">${COLORS.map((c) => `<label class="cz-color"><input type="radio" name="color" value="${c.id}"><span style="--sw:${c.swatch}"></span><em>${esc(c.label)}</em></label>`).join("")}</div>
        </fieldset>
        <label class="cz__group cz__text"><span class="cz__label"><span>03</span>שם או משפט <em class="cz__count">0/18</em></span>
          <input name="text" maxlength="18" autocomplete="off" placeholder="כתבו כאן…">
        </label>
      </form>
      <a class="wa-link wa-link--block cz__cta" href="${whatsappLink("היי עדי, עיצבתי פריט באתר 🙂")}" target="_blank" rel="noopener"><span class="wa-link__icon">${ICONS.whatsapp}</span><span>אני רוצה כזה, שולחים לעדי</span></a>
      <div class="cz__more">
        <button type="button" class="add-btn" data-add>${ICON_BAG}<span>הוספה לסל</span></button>
        <button type="button" class="add-btn add-btn--soft" data-share>${ICON_SHARE}<span>שלחו לחבר</span></button>
      </div>
      <p class="price-note cz__price">${esc(PRICE_NOTE)}</p>
    </aside>`);

  const canvas = $(".store__canvas", el);
  const label = $(".store__label", el);
  const tabs = $$("[data-tab]", el);
  const help = $(".store__help", el);
  const helpBtn = $(".tabbar__help", el);
  const panel = $(".customizer", el);
  const form = $(".cz__form", el);
  const cta = $(".cz__cta", el);
  const count = $(".cz__count", el);
  let scene = null;
  let current = null;
  let opener = null;

  function showLabel(item, pt) {
    if (!item) return label.removeAttribute("data-on");
    const k = KINDS[item.kind];
    $("b", label).textContent = item.data.text ? `${k.name} · ${item.data.text}` : k.name;
    $("span", label).textContent = k.caption;
    label.style.transform = `translate(${pt.x}px, ${pt.y + 10}px) translateX(-50%)`;
    label.setAttribute("data-on", "");
  }

  function message(item) {
    const k = KINDS[item.kind];
    const p = PATTERNS.find((x) => x.id === item.data.pattern)?.label;
    const c = COLORS.find((x) => x.id === item.data.color)?.label;
    return `היי עדי! עיצבתי באתר ${k.name}:\nדוגמה: ${p} · צבע: ${c}\nכיתוב: ${item.data.text || "בלי כיתוב"}\nאשמח לשמוע עוד 🙂`;
  }

  function open(item) {
    current = item;
    opener = document.activeElement;
    const k = KINDS[item.kind];
    $(".cz__title", el).textContent = k.name;
    $(".cz__caption", el).textContent = `משנים את ${k.noun} ורואים אותו מתעדכן מולכם.`;
    form.pattern.value = item.data.pattern;
    form.color.value = item.data.color;
    form.text.value = item.data.text || "";
    count.textContent = `${form.text.value.length}/18`;
    cta.href = whatsappLink(message(item));
    panel.hidden = false;
    el.setAttribute("data-customizing", "");
    scene.select(item);
    requestAnimationFrame(() => $(".cz__close", el).focus());
  }

  function close() {
    if (!current) return;
    current = null;
    panel.hidden = true;
    el.removeAttribute("data-customizing");
    scene?.select(null);
    opener?.focus?.();
  }

  form.addEventListener("input", () => {
    if (!current) return;
    scene.redesign(current, { pattern: form.pattern.value, color: form.color.value, text: form.text.value.trim(), patternColor: undefined });
    cta.href = whatsappLink(message(current));
    count.textContent = `${form.text.value.length}/18`;
  });
  form.addEventListener("submit", (e) => e.preventDefault());

  /** Human summary of the current design, for the basket and share text. */
  const designDetail = (item) => {
    const p = PATTERNS.find((x) => x.id === item.data.pattern)?.label;
    const c = COLORS.find((x) => x.id === item.data.color)?.label;
    return `דוגמה: ${p} · צבע: ${c}${item.data.text ? ` · כיתוב: ${item.data.text}` : ""}`;
  };
  $("[data-add]", panel).addEventListener("click", () => {
    if (!current) return;
    addAndConfirm({ title: KINDS[current.kind].name, detail: designDetail(current) });
  });
  $("[data-share]", panel).addEventListener("click", async () => {
    if (!current) return;
    const link = giftShareLink({ k: current.kind, i: current.index, p: current.data.pattern, c: current.data.color, t: current.data.text || "" });
    const r = await shareLink(link, `עיצבתי ${KINDS[current.kind].name} ב־Adida, תראו:`);
    if (r === "copied") toast("הקישור הועתק, אפשר להדביק לחבר");
    if (r === "failed") toast("לא הצלחנו לשתף. נסו שוב");
  });
  $(".cz__close", el).addEventListener("click", close);
  // phones: swipe the panel header down to close
  let pull = null;
  $(".cz__head", el).addEventListener("pointerdown", (e) => (pull = e.clientY));
  $(".cz__head", el).addEventListener("pointerup", (e) => {
    if (pull !== null && e.clientY - pull > 50) close();
    pull = null;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (current) close();
    else if (!help.hidden) {
      help.hidden = true;
      helpBtn.setAttribute("aria-expanded", "false");
      helpBtn.focus();
    }
  });

  tabs.forEach((b) =>
    b.addEventListener("click", () => {
      close();
      tabs.forEach((x) => x.toggleAttribute("aria-current", x === b));
      scene?.goTo(TABS.find((t) => t.id === b.dataset.tab));
      el.setAttribute("data-moved", "");
    }),
  );
  /** Opens the item and design a friend shared (#gift=...). */
  function openSharedGift() {
    const shared = readShared();
    if (shared?.type !== "gift") return;
    const g = shared.data;
    const item = scene.findItem(g.k, g.i);
    if (!item) return;
    const tab = TABS.find((t) => t.wall === item.wall && !t.zoom);
    tabs.forEach((x) => x.toggleAttribute("aria-current", x.dataset.tab === tab.id));
    scene.goTo(tab);
    scene.redesign(item, { pattern: g.p, color: g.c, text: g.t, patternColor: undefined });
    el.setAttribute("data-moved", "");
    setTimeout(() => {
      open(item);
      toast("קיבלתם עיצוב מחבר/ה. אפשר לשנות ולהזמין");
    }, 1200);
    history.replaceState(null, "", location.pathname);
  }

  // side arrows + keyboard arrows (RTL: left = next wall)
  $(".store__arrow--next", el).addEventListener("click", () => (close(), scene?.step(1)));
  $(".store__arrow--prev", el).addEventListener("click", () => (close(), scene?.step(-1)));
  let inView = true;
  new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting;
      document.documentElement.toggleAttribute("data-store-view", e.intersectionRatio > 0.15);
    },
    { threshold: [0, 0.15, 0.5] },
  ).observe(el);
  document.addEventListener("keydown", (e) => {
    if (!inView || current || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    if (e.key === "ArrowLeft") scene?.step(1);
    else if (e.key === "ArrowRight") scene?.step(-1);
  });

  helpBtn.addEventListener("click", () => {
    help.hidden = !help.hidden;
    helpBtn.setAttribute("aria-expanded", String(!help.hidden));
  });

  // A still picture of the store paints first (fast first screen). It stays as the
  // fallback when 3D is off (reduced motion, weak device, no WebGL) and fades out
  // once the live scene renders.
  if (!painted)
    canvas.insertAdjacentHTML(
      "afterend",
      `<picture class="store__poster"><source media="(max-width: 760px)" srcset="images/store-poster-m.webp"><img src="images/store-poster-d.webp" width="1440" height="900" fetchpriority="high" alt="חנות Adida: קיר ורוד עם הלוגו ומוט של בגדי גוף מודפסים בשמות ובדוגמאות"></picture>`,
    );
  if (!use3D()) {
    el.setAttribute("data-static", "");
    return;
  }

  // three.js boots on the visitor's first interaction (touch, scroll, mouse, key)
  // or after a short quiet period, so it never competes with the first paint
  let booted = false;
  const kickoff = () => {
    if (booted) return;
    booted = true;
    ["pointerdown", "pointermove", "wheel", "scroll", "keydown", "touchstart"].forEach((t) => window.removeEventListener(t, kickoff));
    boot();
  };
  ["pointerdown", "pointermove", "wheel", "scroll", "keydown", "touchstart"].forEach((t) =>
    window.addEventListener(t, kickoff, { once: true, passive: true }),
  );
  window.addEventListener("load", () => setTimeout(kickoff, readShared()?.type === "gift" ? 0 : 4000), { once: true });

  function boot() {
    document.fonts.load("700 40px Fredoka").finally(async () => {
      try {
        const { createRoomScene } = await import("../three/roomScene.js");
        scene = createRoomScene(canvas, {
          onHover: showLabel,
          onSelect: open,
          onFirstFrame: () => el.setAttribute("data-3d", ""),
        onTapOutside: () => close(),
          onWall: (i) => {
            const tab = TABS.find((t) => t.wall === i && !t.zoom);
            tabs.forEach((x) => x.toggleAttribute("aria-current", x.dataset.tab === tab.id));
            el.setAttribute("data-moved", "");
          },
        });
        el.setAttribute("data-3d", "");
        openSharedGift();
      } catch (err) {
        console.warn("3D store unavailable", err);
        el.setAttribute("data-no3d", "");
      }
    });
  }
}
