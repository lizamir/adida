// Adida's catalogue for the home page, from content.md (approved texts, 17.12).
// Regular prices are still waiting for Adi's final OK (content.md). Launch price = 30% off, rounded down.
// Round 9 (Liz, 20.12): no phone photos on the site. Every product image is a studio-style
// generated photo of the item type (Magnific), shown as "הדמיה" until Adi has a real shoot.

export type Gift = { id: string; name: string; short: string; price: number; from?: boolean; img: string; w: number; h: number };

const G = {
  pack: { id: "pack", name: "חבילת לידה", short: "חבילת לידה", price: 189, from: true, img: "/img/world/pack.webp" },
  onesie: { id: "onesie", name: "בגד גוף עם משפט", short: "בגד גוף", price: 59, img: "/img/world/onesie.webp" },
  pacifier: { id: "pacifier", name: "מוצץ עם שם", short: "מוצץ", price: 39, img: "/img/world/pacifier.webp" },
  mask: { id: "mask", name: "מסכת שינה עם כינוי", short: "מסכת שינה", price: 45, img: "/img/world/mask.webp" },
  cup: { id: "cup", name: "כוס זכוכית עם שם", short: "כוס זכוכית", price: 49, img: "/img/world/cup.webp" },
  bottle: { id: "bottle", name: "בקבוק עם שם", short: "בקבוק", price: 79, img: "/img/world/bottle.webp" },
  tote: { id: "tote", name: "תיק בד עם משפט", short: "תיק בד", price: 55, img: "/img/world/tote.webp" },
  candle: { id: "candle", name: "צנצנת נר", short: "צנצנת נר", price: 40, img: "/img/world/candle.webp" },
  shirt: { id: "shirt", name: "חולצת יום הולדת", short: "חולצה", price: 50, img: "/img/world/shirt.webp" },
  board: { id: "board", name: "קרש חיתוך עם הקדשה", short: "קרש חיתוך", price: 99, img: "/img/world/board.webp" },
  apron: { id: "apron", name: "סינר עם שם", short: "סינר", price: 75, img: "/img/world/apron.webp" },
};
// cut-out sizes (px), so next/image keeps each product's real shape
const SIZE: Record<string, [number, number]> = {
  pack: [721, 1000], onesie: [901, 1000], pacifier: [144, 1000], mask: [1000, 476], cup: [455, 1000],
  bottle: [247, 900], tote: [526, 900], candle: [579, 900], shirt: [1000, 845], board: [694, 1000], apron: [554, 900],
};
const g = (k: keyof typeof G): Gift => ({ ...G[k], w: SIZE[k][0], h: SIZE[k][1] });

export type Occasion = { id: string; word: string; title: string; sub: string; tint: string; gifts: Gift[]; ask: string };

export const OCCASIONS: Occasion[] = [
  { id: "birth", word: "לידה", title: "לידה ויולדת", sub: "לביקור הראשון: חבילה עם מחזיק מוצץ, טטרה, כוס לאמא וחולצה, או מתנה אחת עם השם של התינוק.", tint: "#f4e3e3", gifts: [g("onesie"), g("pacifier"), g("pack"), g("mask")], ask: "לידה" },
  { id: "teachers", word: "גננת", title: "מורות וגננות", sub: "כוס, בקבוק או תיק עם השם של הגננת, ו\"תודה\" מכל הילדים.", tint: "#efe6dc", gifts: [g("cup"), g("bottle"), g("tote"), g("candle")], ask: "גננת" },
  { id: "friend", word: "חברה", title: "לחברה וליום הולדת", sub: "הכינוי שלכן, משפט פנימי, או השם שלה בזהב.", tint: "#f2dcdf", gifts: [g("mask"), g("cup"), g("shirt"), g("tote")], ask: "חברה" },
  { id: "home", word: "בית", title: "לבית ולמטבח", sub: "קרש חיתוך עם הקדשה, סינר עם שם, וכוסות שמתאימות לכל המשפחה.", tint: "#ece3d7", gifts: [g("board"), g("apron"), g("candle"), g("cup")], ask: "בית חדש" },
  { id: "holidays", word: "חג", title: "חגים", sub: "מתנה קטנה עם שם, לחג הקרוב. השנה: דמי חנוכה בתיק משלהם.", tint: "#f1e2da", gifts: [g("tote"), g("candle"), g("cup"), g("board")], ask: "חג" },
];

// the products in the "name on every gift" stage (eleven photos from Muse, 21.12)
export const ON_PRODUCT: Gift[] = [g("onesie"), g("mask"), g("tote"), g("cup"), g("board"), g("pacifier"), g("pack"), g("bottle"), g("candle"), g("shirt"), g("apron")];
export const giftOf = (id: string) => ON_PRODUCT.find((x) => x.id === id)!;
