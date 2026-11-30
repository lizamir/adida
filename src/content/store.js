// The 3D store: one room, one wall per department. Items here are illustrative
// 3D versions of Adi's products; every one can be redesigned live by the visitor.

export const TABS = [
  { id: "lobby", label: "לובי", wall: 0, zoom: 0 },
  { id: "baby", label: "לתינוק", wall: 0, zoom: 1 },
  { id: "cups", label: "כוסות", wall: 1, zoom: 0 },
  { id: "bags", label: "תיקים", wall: 2, zoom: 0 },
  { id: "home", label: "לבית", wall: 3, zoom: 0 },
];

/** Wall colors, in yaw order (0°, 90°, 180°, 270°). */
// Curated palette: pink leads, orange second, warm peach/rose neutrals (no lime or lilac on big surfaces).
export const WALLS = ["#f26fa9", "#f7b39b", "#ff8a1f", "#f9c3d2"];
export const FLOOR = "#fbd0c0";

export const ONESIES = [
  { base: "#ffffff", pattern: "none", color: "blush", text: "הנסיכה הקטנה" },
  { base: "#f8d3dc", pattern: "hearts", color: "blush", text: "" },
  { base: "#cdeee2", pattern: "none", color: "navy", text: "ילדתי ילד מושלם" },
  { base: "#e3d8ff", pattern: "stars", color: "gold", text: "" },
  { base: "#fff3c4", pattern: "none", color: "black", text: "ליה" },
  { base: "#cfe6ff", pattern: "daisies", color: "navy", text: "" },
  { base: "#ffffff", pattern: "none", color: "navy", text: "הנסיך הקטן" },
  { base: "#dff5c8", pattern: "plants", color: "sage", text: "" },
  { base: "#ffe1cc", pattern: "none", color: "blush", text: "אח גדול" },
];

export const CUPS = [
  { pattern: "daisies", color: "sage", text: "" },
  { pattern: "leopard", color: "gold", patternColor: "black", text: "Carmen" },
  { pattern: "hearts", color: "blush", text: "" },
  { pattern: "plants", color: "sage", text: "תודה!" },
  { pattern: "none", color: "gold", text: "נועה" },
  { pattern: "stars", color: "gold", text: "" },
  { pattern: "leaves", color: "gold", text: "" },
  { pattern: "hearts", color: "black", text: "Mom" },
  { pattern: "daisies", color: "blush", text: "" },
];

export const TOTES = [
  { base: "#efe6d4", pattern: "none", color: "gold", text: "אין נסיך קומי", motif: "princess" },
  { base: "#1d1915", pattern: "stars", color: "gold", text: "" },
  { base: "#f6d8e0", pattern: "hearts", color: "blush", text: "גננת על" },
];

export const HOME = {
  candles: [
    { pattern: "leaves", color: "gold", text: "love grows" },
    { pattern: "hearts", color: "blush", text: "home" },
    { pattern: "daisies", color: "sage", text: "שבת שלום" },
  ],
  masks: [
    { base: "#1b2440", pattern: "none", color: "navy", text: "DoDa SruFa" },
    { base: "#f3c6d3", pattern: "stars", color: "black", text: "Do not disturb" },
    { base: "#1d1915", pattern: "none", color: "gold", text: "Queen" },
  ],
};

/** Hover label + customizer copy per item kind. */
export const KINDS = {
  onesie: { name: "בגד גוף", caption: "שם, משפט או תאריך לידה", noun: "בגד הגוף" },
  cup: { name: "כוס זכוכית", caption: "מכסה במבוק וקש זכוכית", noun: "הכוס" },
  tote: { name: "תיק בד", caption: "משפט, איור או שם בזהב", noun: "התיק" },
  candle: { name: "צנצנת נר", caption: "על בסיס עץ עם נר", noun: "הצנצנת" },
  mask: { name: "מסכת שינה", caption: "כינוי בהדפס", noun: "המסכה" },
};

export const STORE_COPY = {
  help: "מסתובבים בחנות עם הלשוניות למטה. לוחצים על פריט כדי לעצב אותו מחדש: דוגמה, צבע ושם. כשזה מושלם, שולחים לעדי בוואטסאפ.",
  note: "הדמיות תלת ממד להמחשה",
};
