"use client";
// Everything the visitor chose for the gift: name, lettering, thread colour, occasion, product.
// One store for the whole page, kept in this browser only (localStorage). null = not chosen yet,
// and then the site shows a fitting default without claiming in the message that it was chosen.
import { useSyncExternalStore } from "react";
import { ON_PRODUCT } from "./catalog";

export const MAX_NAME = 12;
export const DEFAULT_NAME = "נועה";

// `v`: the CSS variable from layout.tsx. `em`: average letter width before the font is measured.
// `k`: optical size, so the four look equally big. `say`: how it reads in the message to Adi.
// `grow`: extra body for hairline letterings, so a thread can really hold them.
// Round 16 (Liz): thin, delicate letters; the heavy weights looked like stickers.
export const FONTS = [
  { id: "soft", label: "כתב יד עדין", v: "--nf-soft", weight: 300, em: 0.58, k: 0.72, grow: 0 },
  { id: "happy", label: "כתב יד שמח", v: "--nf-happy", weight: 400, em: 0.5, k: 0.86, grow: 0 },
  { id: "clean", label: "נקי", v: "--nf-clean", weight: 300, em: 0.56, k: 0.7, grow: 0.004 },
  { id: "classic", label: "אלגנטי", v: "--nf-classic", weight: 300, em: 0.53, k: 0.8, grow: 0.006 },
] as const;
export type FontId = (typeof FONTS)[number]["id"];
export const fontOf = (id: FontId) => FONTS.find((f) => f.id === id)!;

export const THREADS = [
  { id: "plum", label: "שזיף", hex: "#302332" },
  { id: "rose", label: "ורוד", hex: "#c58e9d" },
  { id: "blush", label: "סומק", hex: "#f3e2e2" },
  { id: "linen", label: "פשתן", hex: "#ebe1d6" },
  { id: "gold", label: "זהב עדין", hex: "#c9a45c" },
] as const;
export type ThreadId = (typeof THREADS)[number]["id"];
export const threadOf = (id: ThreadId) => THREADS.find((t) => t.id === id)!;

// the lettering that suits each occasion, until the visitor picks one
const FONT_FOR: Record<string, FontId> = { birth: "soft", friend: "soft", teachers: "soft", home: "classic", holidays: "classic" };

// a gift the visitor put in the box, with the name and lettering it had at that moment
export type Pick = { key: number; id: string; name: string; named: boolean; font: FontId };
export const MAX_PICKS = 12;
type State = { name: string; font: FontId | null; thread: ThreadId | null; occasion: string | null; picks: Pick[] };
const EMPTY: State = { name: "", font: null, thread: null, occasion: null, picks: [] };
const KEY = "adida-gift-3"; // round 25: the box of picked gifts
let state: State | null = null;
const subs = new Set<() => void>();

// saved data can be old or damaged: names are cut again, and gifts that left the catalogue are dropped
const cleanName = (t: string) => [...t.replace(/\p{Cs}/gu, "")].slice(0, MAX_NAME).join("");

function read(): State {
  if (state) return state;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    state = {
      name: typeof s.name === "string" ? cleanName(s.name) : "",
      font: FONTS.some((f) => f.id === s.font) ? s.font : null,
      thread: THREADS.some((t) => t.id === s.thread) ? s.thread : null,
      occasion: null, // each visit starts without an occasion
      picks: Array.isArray(s.picks)
        ? s.picks.filter((p: Pick) => typeof p?.name === "string" && ON_PRODUCT.some((g) => g.id === p.id) && FONTS.some((f) => f.id === p.font)).slice(0, MAX_PICKS).map((p: Pick) => ({ ...p, name: cleanName(p.name) }))
        : [],
    };
  } catch {
    state = EMPTY;
  }
  return state;
}
export function setGift(patch: Partial<State>) {
  state = { ...read(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {} // private mode: the choice still works for this visit
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};

export function useGift() {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  const name = s.name.trim() || DEFAULT_NAME;
  return { ...s, raw: s.name, name, named: !!s.name.trim(), font: s.font ?? FONT_FOR[s.occasion ?? "birth"] ?? "soft", fontPicked: !!s.font };
}

export function addPick(id: string) {
  const s = read();
  if (s.picks.length >= MAX_PICKS) return false;
  const pick = { key: Date.now(), id, name: s.name.trim() || DEFAULT_NAME, named: !!s.name.trim(), font: s.font ?? "soft" };
  setGift({ picks: [...s.picks, pick] });
  return true;
}
export const dropPick = (key: number) => setGift({ picks: read().picks.filter((p) => p.key !== key) });

// writing direction of the name itself: the first letter decides (Hebrew or not)
export const dirOf = (t: string) => (/^[^\p{L}]*[\u0590-\u08ff]/u.test(t) ? "rtl" : /\p{L}/u.test(t) ? "ltr" : "rtl");

// the ready message: product, occasion, name, lettering and colour
export function giftMessage(o: { product?: string; ask?: string; name: string; named: boolean; font: FontId; color?: string }) {
  const who = o.named ? `עם השם ${o.name}` : "עם שם שאכתוב לך";
  const parts = [`${o.product ? `${o.product} ` : ""}${who}`, fontOf(o.font).label === "נקי" ? "כתב נקי" : o.font === "classic" ? "כתב אלגנטי" : fontOf(o.font).label];
  if (o.color) parts.push(`צבע ${o.color}`);
  return `היי עדי, אני רוצה מתנה${o.ask ? ` ל${o.ask}` : ""}${o.product ? ":" : ""} ${parts.join(", ")}`;
}

// the whole box in one message to Adi
export function boxMessage(picks: Pick[], label: (id: string) => string) {
  const lines = picks.map((p, i) => `${i + 1}. ${label(p.id)}, ${p.named ? `עם השם ${p.name}` : "עם שם שאכתוב לך"}, ${fontOf(p.font).label}`);
  return `היי עדי, מילאתי קופסה באתר:\n${lines.join("\n")}\nאפשר הדמיה?`;
}
