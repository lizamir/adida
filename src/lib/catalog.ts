// Adida's catalogue for the home page, from content.md (approved texts, 17.12).
// Regular prices are still waiting for Adi's final OK (content.md). Launch price = 30% off, rounded down.
// Round 9 (Liz, 20.12): no phone photos on the site. Every product image is a studio-style
// generated photo of the item type (Magnific), shown as "הדמיה" until Adi has a real shoot.

export type Gift = { id: string; name: string; price: number; from?: boolean; img: string; w: number; h: number };

const G = {
  pack: { id: "pack", name: "חבילת לידה", price: 189, from: true, img: "/img/items/tetra.webp" },
  onesie: { id: "onesie", name: "בגד גוף עם משפט", price: 59, img: "/img/items/onesie.webp" },
  pacifier: { id: "pacifier", name: "מוצץ עם שם", price: 39, img: "/img/items/pacifier.webp" },
  mask: { id: "mask", name: "מסכת שינה עם כינוי", price: 45, img: "/img/items/mask.webp" },
  cup: { id: "cup", name: "כוס זכוכית עם שם", price: 49, img: "/img/items/cup.webp" },
  leopard: { id: "leopard", name: "כוס נמר עם שם", price: 49, img: "/img/items/leopard.webp" },
  bottle: { id: "bottle", name: "בקבוק עם שם", price: 79, img: "/img/items/bottle.webp" },
  tote: { id: "tote", name: "תיק בד עם משפט", price: 55, img: "/img/items/tote.webp" },
  candle: { id: "candle", name: "צנצנת נר", price: 40, img: "/img/items/candle.webp" },
  shirt: { id: "shirt", name: "חולצת יום הולדת", price: 50, img: "/img/items/shirt.webp" },
  board: { id: "board", name: "קרש חיתוך עם הקדשה", price: 99, img: "/img/items/board.webp" },
  apron: { id: "apron", name: "סינר עם שם", price: 75, img: "/img/items/apron.webp" },
};
// cut-out sizes (px), so next/image keeps each product's real shape
const SIZE: Record<string, [number, number]> = {
  pack: [520, 352], onesie: [520, 409], pacifier: [267, 520], mask: [520, 236], cup: [199, 520], leopard: [278, 520],
  bottle: [154, 520], tote: [291, 520], candle: [520, 380], shirt: [520, 331], board: [327, 520], apron: [503, 520],
};
const g = (k: keyof typeof G): Gift => ({ ...G[k], w: SIZE[k][0], h: SIZE[k][1] });

export type Occasion = { id: string; word: string; title: string; sub: string; tint: string; gifts: Gift[]; ask: string };

export const OCCASIONS: Occasion[] = [
  { id: "birth", word: "לידה", title: "לידה ויולדת", sub: "לביקור הראשון: חבילה עם מחזיק מוצץ, טטרה, כוס לאמא וחולצה, או מתנה אחת עם השם של התינוק.", tint: "#f4e3e3", gifts: [g("onesie"), g("pacifier"), g("pack"), g("mask")], ask: "לידה" },
  { id: "teachers", word: "גננת", title: "מורות וגננות", sub: "כוס, בקבוק או תיק עם השם של הגננת, ו\"תודה\" מכל הילדים.", tint: "#efe6dc", gifts: [g("cup"), g("bottle"), g("tote"), g("candle")], ask: "גננת" },
  { id: "friend", word: "חברה", title: "לחברה וליום הולדת", sub: "הכינוי שלכן, משפט פנימי, או השם שלה בזהב.", tint: "#f2dcdf", gifts: [g("leopard"), g("mask"), g("shirt"), g("tote")], ask: "חברה" },
  { id: "home", word: "בית", title: "לבית ולמטבח", sub: "קרש חיתוך עם הקדשה, סינר עם שם, וכוסות שמתאימות לכל המשפחה.", tint: "#ece3d7", gifts: [g("board"), g("apron"), g("candle"), g("cup")], ask: "בית חדש" },
  { id: "holidays", word: "חג", title: "חגים", sub: "מתנה קטנה עם שם, לחג הקרוב. השנה: דמי חנוכה בתיק משלהם.", tint: "#f1e2da", gifts: [g("tote"), g("candle"), g("cup"), g("board")], ask: "חג" },
];

// where the name sits on each product in the live preview (x/y: percent of the product image;
// size: font size in percent of the card width)
export type Print = { x: number; y: number; w: number; rot?: number; size: number };
export const ON_PRODUCT: { gift: Gift; print: Print }[] = [
  { gift: g("cup"), print: { x: 50, y: 42, w: 70, size: 15 } },
  { gift: g("tote"), print: { x: 50, y: 50, w: 58, size: 14 } },
  { gift: g("board"), print: { x: 50, y: 46, w: 64, size: 17 } },
  { gift: g("onesie"), print: { x: 50, y: 60, w: 34, size: 10 } },
  { gift: g("mask"), print: { x: 50, y: 46, w: 50, size: 15 } },
];
