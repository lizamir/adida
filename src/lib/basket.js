// Gift basket: collects items from anywhere on the site and sends them to Adi as
// ONE WhatsApp message. No checkout, no prices (by design). Saved per visitor in
// localStorage as a convenience; works without it.
import { whatsappLink } from "../content/brand.js";

const KEY = "adida-basket";
const listeners = new Set();

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

let items = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage blocked: keep in memory */
  }
  listeners.forEach((cb) => cb(items));
}

export const getBasket = () => items;
export const onBasket = (cb) => (listeners.add(cb), () => listeners.delete(cb));

/** Adds { title, detail, img? } and returns the stored item. */
export function addToBasket(item) {
  const stored = { uid: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, ...item };
  items = [...items, stored];
  save();
  return stored;
}

export function removeFromBasket(uid) {
  items = items.filter((i) => i.uid !== uid);
  save();
}

export function clearBasket() {
  items = [];
  save();
}

/** One tidy WhatsApp message with every item on its own line. */
export function basketMessage(list = items) {
  const lines = list.map((i, n) => `${n + 1}. ${i.title}${i.detail ? ` (${i.detail})` : ""}`);
  return `היי עדי! הנה סל המתנות שלי מהאתר:\n${lines.join("\n")}\n\nאשמח לשמוע עוד 🙂`;
}

export const basketWhatsApp = (list = items) => whatsappLink(basketMessage(list));

// ---------- share links (the gift travels inside the URL hash) ----------

const toB64 = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
const fromB64 = (s) => JSON.parse(decodeURIComponent(escape(atob(s))));

const base = () => `${location.origin}${location.pathname}`;

/** Link that opens the site showing this basket to a friend. */
export const basketShareLink = (list = items) => `${base()}#basket=${encodeURIComponent(toB64(list.map(({ title, detail, img }) => ({ title, detail, img }))))}`;

/** Link that opens the 3D store on one item with a specific design. */
export const giftShareLink = (gift) => `${base()}#gift=${encodeURIComponent(toB64(gift))}`;

/** Reads a shared basket or gift from the current URL (null when none). */
export function readShared() {
  const m = location.hash.match(/^#(basket|gift)=(.+)$/);
  if (!m) return null;
  try {
    return { type: m[1], data: fromB64(decodeURIComponent(m[2])) };
  } catch {
    return null;
  }
}

/** Native share sheet on phones; falls back to copying the link. Returns "shared" | "copied" | "failed". */
export async function shareLink(url, text) {
  if (navigator.share) {
    try {
      await navigator.share({ title: "Adida · מתנה עם שם", text, url });
      return "shared";
    } catch (e) {
      if (e?.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}
