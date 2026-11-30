// Options for the 3D gift studio.
export const STUDIO = {
  kicker: "קופסת מתנה",
  titleStart: "בונים",
  titleAccent: "קופסה",
  titleEnd: "",
  lead: "בחרו פריטים, דוגמה וכיתוב, וההדמיה מתעדכנת מולכם. כשזה מרגיש נכון, שולחים לעדי בוואטסאפ והיא ממשיכה משם.",
  note: "ההדמיה להמחשה בלבד. הפריטים, הצבעים והגדלים הסופיים נקבעים יחד עם עדי.",
};

export const ITEMS = [
  { id: "onesie", label: "בגד גוף", default: true },
  { id: "cup", label: "כוס זכוכית", default: true },
  { id: "tote", label: "תיק בד", default: false },
  { id: "mask", label: "מסכת שינה", default: false },
  { id: "candle", label: "צנצנת נר", default: false },
  { id: "clip", label: "קליפס מוצץ", default: true },
];

export const PATTERNS = [
  { id: "none", label: "נקי" },
  { id: "daisies", label: "פרחים" },
  { id: "hearts", label: "לבבות" },
  { id: "leopard", label: "נמר" },
  { id: "plants", label: "עציצים" },
  { id: "leaves", label: "עלי שלכת" },
  { id: "stars", label: "כוכבים" },
];

/** Print colors. `hex` paints the 3D print, `swatch` is the UI chip. */
export const COLORS = [
  { id: "gold", label: "זהב", hex: "#d9a441", swatch: "linear-gradient(135deg,#ffe29a,#d9a441 55%,#a8741f)" },
  { id: "navy", label: "נייבי", hex: "#23306b", swatch: "#23306b" },
  { id: "sage", label: "ירוק", hex: "#1f6b52", swatch: "#1f6b52" },
  { id: "blush", label: "ורוד", hex: "#e48aa0", swatch: "#e48aa0" },
  { id: "black", label: "שחור", hex: "#1a1612", swatch: "#1a1612" },
];

export const BOXES = [
  { id: "cream", label: "שמנת", hex: "#efe4d2" },
  { id: "black", label: "שחור", hex: "#1d1915" },
  { id: "blush", label: "פודרה", hex: "#ecc6c0" },
  { id: "sage", label: "מרווה", hex: "#b9cdb9" },
];
