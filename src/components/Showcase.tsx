"use client";
// Round 9 (Liz, 20.12: "generic and boring", no phone photos). Three Marevo-style stages:
// 1. OccasionStage: the section pins and every scroll step switches occasion: a giant word,
//    the glow and four studio product photos that fly in and float with depth against the
//    cursor. Tabs, keyboard and the counter jump between occasions. Phone: no pin, tabs only.
// 2. NameStage: the differentiator. The name typed anywhere on the site is printed live on
//    five products; pick ink (gold, plum, rose) and lettering (hand, print). Cards lift and the
//    product hops on hover. A preview, marked as one: Adi sends a final one before she makes it.
// 3. BoxStage: "how to order" as an exploded gift box (Marevo's exploded device). Scrolling
//    puts it together step by step: the gift with your name goes in, the card, the tissue,
//    the lid, the bow. Phone and reduced motion: the four steps with the parts, no pin.
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { WaIcon } from "./Logo";
import { ON_PRODUCT, OCCASIONS, type Gift } from "@/lib/catalog";
import { saleOn, salePrice, waLink } from "@/lib/site";

const NAME_KEY = "adida-name";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ── shared bits ── */

export function useSharedName() {
  const [name, setName] = useState("נועה");
  useEffect(() => {
    const saved = localStorage.getItem(NAME_KEY);
    if (saved !== null) setName(saved);
    const on = (e: Event) => setName((e as CustomEvent<string>).detail);
    window.addEventListener("adida:name", on);
    return () => window.removeEventListener("adida:name", on);
  }, []);
  const set = (v: string) => {
    setName(v);
    localStorage.setItem(NAME_KEY, v);
    window.dispatchEvent(new CustomEvent("adida:name", { detail: v }));
  };
  return [name, set] as const;
}

function useSale() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(saleOn()), []);
  return on;
}

function Price({ g, sale }: { g: Gift; sale: boolean }) {
  const from = g.from ? "החל מ־" : "";
  if (!sale) return <span className="price"><b>{from}{g.price} ₪</b></span>;
  return (
    <span className="price">
      <s aria-label={`במקום ${g.price} שקלים`}>{g.price} ₪</s>
      <b>{from}{salePrice(g.price)} ₪</b>
    </span>
  );
}

// progress of a tall section through the viewport, 0..1 (for pinned stages)
function usePin(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(clamp(-r.top / Math.max(1, r.height - innerHeight)));
    };
    const on = () => (raf ||= requestAnimationFrame(read));
    read();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [ref, enabled]);
  return p;
}

function usePinned() {
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)");
    const on = () => setPinned(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return pinned;
}

export function Reveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((l) => l.forEach((x) => x.isIntersecting && (x.target.classList.add("in"), io.unobserve(x.target))), { rootMargin: "0px 0px -12% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return null;
}

/* ── 1. occasions ── */

const SLOTS = [
  { x: 24, y: 30, s: 1, d: 0.9 },
  { x: 55, y: 24, s: 0.8, d: 0.5 },
  { x: 66, y: 64, s: 1.08, d: 1.2 },
  { x: 34, y: 70, s: 0.78, d: 0.35 },
];

export function OccasionStage() {
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pinned = usePinned();
  const p = usePin(sec, pinned);
  const [tab, setTab] = useState(0);
  const sale = useSale();
  const N = OCCASIONS.length;
  const i = pinned ? Math.min(N - 1, Math.floor(p * N * 0.999)) : tab;
  const o = OCCASIONS[i];

  // depth against the cursor: each product moves by its own depth
  useEffect(() => {
    if (!pinned) return;
    const el = stage.current;
    if (!el) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    };
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, [pinned]);

  const go = useCallback(
    (k: number) => {
      const el = sec.current;
      if (!pinned || !el) return setTab(k);
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + ((k + 0.5) / N) * (el.offsetHeight - innerHeight), behavior: "smooth" });
    },
    [pinned, N],
  );

  return (
    <section ref={sec} id="for-who" className={`occ ${pinned ? "is-pinned" : ""}`} style={{ "--n": N } as React.CSSProperties} aria-labelledby="occ-title">
      <div ref={stage} className="occ-stage">
        {OCCASIONS.map((x, k) => (
          <div key={x.id} className={`occ-tint ${k === i ? "is-on" : ""}`} style={{ background: `radial-gradient(ellipse 60% 55% at 50% 48%, #fffaf6, ${x.tint} 70%)` }} aria-hidden="true" />
        ))}
        <p className="occ-word" key={`w-${o.id}`} aria-hidden="true">{o.word}</p>

        <ul className="occ-items" key={`i-${o.id}`} aria-hidden="true">
          {o.gifts.map((g, k) => {
            const s = SLOTS[k];
            return (
              <li key={g.id} className="occ-item" style={{ left: `${s.x}%`, top: `${s.y}%`, "--s": s.s, "--d": s.d, "--k": k } as React.CSSProperties}>
                <Image src={g.img} alt="" width={g.w} height={g.h} sizes="22vw" />
              </li>
            );
          })}
        </ul>

        <div className="occ-head">
          <p className="eyebrow">למי המתנה?</p>
          <h2 id="occ-title" className="occ-title" key={`t-${o.id}`}>{o.title}</h2>
          <p className="occ-sub">{o.sub}</p>
        </div>

        <div className="occ-panel">
          <ul className="occ-gifts">
            {o.gifts.map((g) => (
              <li key={g.id}>
                <span>{g.name}</span>
                <Price g={g} sale={sale} />
              </li>
            ))}
          </ul>
          <a className="btn btn-primary" href={waLink(`היי עדי, אני מחפשת מתנה ל${o.ask} ואשמח לרעיון`)} target="_blank" rel="noopener">
            <WaIcon className="btn-ic" />
            רעיון מעדי ל{o.ask}
          </a>
        </div>

        <div className="occ-nav" role="group" aria-label="בחירת אירוע">
          <span className="occ-count" aria-hidden="true">0{i + 1}<i>/0{N}</i></span>
          {OCCASIONS.map((x, k) => (
            <button key={x.id} type="button" className={`occ-tab ${k === i ? "is-on" : ""}`} aria-pressed={k === i} onClick={() => go(k)}>
              {x.word}
            </button>
          ))}
        </div>
        <p className="occ-note">תמונות המחשה</p>
      </div>
    </section>
  );
}

/* ── 2. the name, live on the products ── */

const INKS = [
  { id: "gold", label: "זהב" },
  { id: "plum", label: "שזיף" },
  { id: "rose", label: "ורוד" },
] as const;
const HANDS = [
  { id: "hand", label: "כתב יד" },
  { id: "print", label: "מודפס" },
] as const;

export function NameStage() {
  const [name, setName] = useSharedName();
  const [ink, setInk] = useState<(typeof INKS)[number]["id"]>("gold");
  const [hand, setHand] = useState<(typeof HANDS)[number]["id"]>("hand");
  const sale = useSale();
  const shown = name.trim() || "השם שלכם";
  const inkLabel = INKS.find((x) => x.id === ink)!.label;
  const handLabel = HANDS.find((x) => x.id === hand)!.label;

  return (
    <section id="gifts" className="sec nm" aria-labelledby="nm-title">
      <div className="wrap nm-head">
        <div>
          <p className="eyebrow">ראו לפני שמזמינים</p>
          <h2 id="nm-title" className="sec-title nm-title">
            השם שלכם.
            <br />
            על כל מתנה.
          </h2>
        </div>
        <div className="nm-tools">
          <label className="nm-field">
            <span>מה לכתוב?</span>
            <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} />
          </label>
          <div className="nm-chips" role="group" aria-label="צבע הכיתוב">
            {INKS.map((x) => (
              <button key={x.id} type="button" className={`nm-chip ink-${x.id}`} aria-pressed={ink === x.id} onClick={() => setInk(x.id)}>
                <i aria-hidden="true" />
                {x.label}
              </button>
            ))}
          </div>
          <div className="nm-chips" role="group" aria-label="סגנון כתב">
            {HANDS.map((x) => (
              <button key={x.id} type="button" className="nm-chip" aria-pressed={hand === x.id} onClick={() => setHand(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className={`nm-row ink-${ink} hand-${hand}`}>
        {ON_PRODUCT.map(({ gift: g, print: pr }) => (
          <li key={g.id} className="nm-card">
            <div className="nm-media">
              <div className="nm-obj" style={g.w > g.h ? { width: "100%", aspectRatio: `${g.w} / ${g.h}` } : { height: "100%", aspectRatio: `${g.w} / ${g.h}` }}>
                <Image src={g.img} alt={`${g.name}, הדמיה עם הכיתוב ${shown}`} width={g.w} height={g.h} sizes="(max-width: 760px) 70vw, 18vw" />
                <span className="nm-print" style={{ left: `${pr.x}%`, top: `${pr.y}%`, width: `${pr.w}%`, "--fs": pr.size } as React.CSSProperties} aria-hidden="true">
                  {shown}
                </span>
              </div>
            </div>
            <h3 className="nm-name">{g.name}</h3>
            <Price g={g} sale={sale} />
            <a className="nm-cta" href={waLink(`היי עדי, אשמח להזמין: ${g.name} · כיתוב: "${shown}" · צבע: ${inkLabel} · סגנון: ${handLabel}`)} target="_blank" rel="noopener">
              להזמין ככה <span aria-hidden="true">←</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="wrap nm-note">אלה הדמיות. לפני שהיא מכינה, עדי שולחת לכם הדמיה סופית לאישור.</p>
    </section>
  );
}

/* ── 3. the gift box, put together by scroll ── */

const STEPS = [
  { t: "מעצבים באתר", d: "בוחרים מתנה, כותבים כיתוב ורואים הדמיה." },
  { t: "שולחים לעדי", d: "לחיצה אחת, וכל הבחירות מגיעות אליה בוואטסאפ." },
  { t: "מאשרים הדמיה", d: "עדי שולחת הדמיה סופית, ומכינה רק אחרי האישור שלכם." },
  { t: "מקבלים", d: "תוך עד שבוע, בדואר ישראל (20 ₪) או באיסוף מחריש." },
];
// each part: exploded pose -> place in the box, over its own slice of the scroll
const PARTS = {
  gift: { from: [-34, -46, -14, 1], to: [0, -20, 0, 0.62], a: 0.06, b: 0.3 },
  card: { from: [36, -40, 16, 0.9], to: [26, 14, -8, 0.5], a: 0.28, b: 0.5 },
  tissue: { from: [34, 26, 10, 0.9], to: [0, -26, 0, 0.98], a: 0.48, b: 0.68 },
  lid: { from: [0, -70, 0, 1], to: [0, 0, 0, 1], a: 0.7, b: 0.84 },
  bow: { from: [-30, 40, -20, 0.8], to: [0, -6, 0, 0.5], a: 0.84, b: 0.98 },
} as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
function pose(k: keyof typeof PARTS, p: number) {
  const q = PARTS[k];
  const t = ease(clamp((p - q.a) / (q.b - q.a)));
  const [x, y, r, s] = q.from.map((v, j) => v + (q.to[j] - v) * t);
  return { t, style: { translate: `${x}% ${y}%`, rotate: `${r}deg`, scale: `${s}` } };
}

export function BoxStage() {
  const sec = useRef<HTMLElement>(null);
  const pinned = usePinned();
  const raw = usePin(sec, pinned);
  const p = pinned ? raw : 1;
  const [name] = useSharedName();
  const step = Math.min(3, Math.floor(p * 4 * 0.999));
  const gift = pose("gift", p), card = pose("card", p), tissue = pose("tissue", p), lid = pose("lid", p), bow = pose("bow", p);
  const baseOp = 1 - clamp((lid.t - 0.8) / 0.2);

  return (
    <section ref={sec} id="how" className={`box ${pinned ? "is-pinned" : ""}`} aria-labelledby="box-title">
      <div className="box-stage">
        <div className="box-copy">
          <p className="eyebrow">איך מזמינים</p>
          <h2 id="box-title" className="sec-title box-title">ארבעה צעדים, עד שבוע.</h2>
          <ol className="box-steps" style={{ "--fill": pinned ? p : 1 } as React.CSSProperties}>
            {STEPS.map((s, k) => (
              <li key={s.t} className={pinned && k === step ? "is-on" : pinned && k < step ? "is-done" : ""}>
                <span className="box-num" aria-hidden="true">{k + 1}</span>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="box-pay">משלמים בביט או בפייבוקס, ישירות לעדי.</p>
        </div>

        <div className="box-scene" aria-hidden="true">
          <div className="box-shadow" />
          <Image className="box-part box-base" src="/img/box/base.webp" alt="" width={700} height={629} style={{ opacity: baseOp }} />
          <div className="box-part box-gift" style={{ ...gift.style, clipPath: `inset(0 0 ${gift.t * 46}% 0)`, opacity: baseOp }}>
            <Image src="/img/items/cup.webp" alt="" width={199} height={520} />
            <span className="box-gift-name">{name.trim() || "השם שלכם"}</span>
          </div>
          <Image className="box-part box-tissue" src="/img/box/tissue.webp" alt="" width={700} height={645} style={{ ...tissue.style, clipPath: `inset(0 0 ${tissue.t * 40}% 0)`, opacity: baseOp }} />
          <Image className="box-part box-lid" src="/img/box/lid.webp" alt="" width={700} height={470} style={{ ...lid.style, opacity: clamp(lid.t / 0.25) }} />
          <Image className="box-part box-card" src="/img/box/card.webp" alt="" width={700} height={588} style={card.style} />
          <Image className="box-part box-bow" src="/img/box/bow.webp" alt="" width={700} height={468} style={{ ...bow.style, opacity: clamp(bow.t / 0.15) }} />
          {pinned && (
            <ul className="box-labels" style={{ opacity: clamp(1 - p * 3) }}>
              <li style={{ left: "6%", top: "6%" }}>המתנה, עם השם שלכם</li>
              <li style={{ right: "2%", top: "8%" }}>כרטיס ברכה</li>
              <li style={{ right: "2%", bottom: "16%" }}>נייר משי</li>
              <li style={{ left: "10%", bottom: "10%" }}>הקופסה</li>
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── bulk: one gift, a name for everyone. Two rows of tags slide with the scroll (no autoplay). ── */

const NAMES = ["נועה", "תמר", "יעל", "מיכל", "שירה", "רוני", "אורי", "הילה", "גלי", "דנה", "ליה", "עדן", "מאיה", "אלה"];

export function BulkRows() {
  const ref = useRef<HTMLDivElement>(null);
  const [name] = useSharedName();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--sp", clamp(1 - (r.top + r.height) / (innerHeight + r.height)).toFixed(3));
    };
    const on = () => (raf ||= requestAnimationFrame(read));
    read();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const mine = name.trim();
  const row = (list: string[]) => list.map((n, k) => (
    <li key={k} className={`tag bulk-tag ${n === mine ? "is-you" : ""}`}>{n}</li>
  ));
  const a = mine ? [...NAMES.slice(0, 5), mine, ...NAMES.slice(5, 10)] : NAMES.slice(0, 10);
  const b = NAMES.slice(4).concat(NAMES.slice(0, 4));
  return (
    <div ref={ref} className="bulk-rows" aria-label="דוגמה: אותה מתנה, שם אחר לכל אחת" role="img">
      <ul className="bulk-row r1" aria-hidden="true">{row(a)}{row(a)}</ul>
      <ul className="bulk-row r2" aria-hidden="true">{row(b)}{row(b)}</ul>
    </div>
  );
}
