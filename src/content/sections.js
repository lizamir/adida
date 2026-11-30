// Copy for the page sections below the 3D store.

/** Shown next to the main calls to action and in the FAQ. No prices on the site, by design. */
export const PRICE_NOTE = "מחירים בפנייה אישית, כל פריט מותאם במיוחד בשבילכם";
export const COLLECTION = {
  kicker: "מהשולחן של עדי, השנה",
  titleStart: "מתנה עם",
  titleAccent: "שם",
  lead: "כל פריט כאן נעשה בהזמנה ואפשר לבקש אותו כמו שהוא, או להחליף צבע, דוגמה וכיתוב.",
};

export const PROCESS = {
  kicker: "איך זה עובד",
  titleStart: "שלושה צעדים.",
  titleAccent: "מתנה אחת.",
  lead: "בלי עגלה ובלי סליקה. מדברים עם עדי, והיא מכינה לכם משהו שאין לאף אחד אחר.",
  steps: [
    { n: "01", title: "בוחרים", text: "פריט מהקטלוג, משהו שעיצבתם בחנות, או רעיון שעוד אין לו צורה." },
    { n: "02", title: "מדייקים עם עדי", text: "בוואטסאפ סוגרים שם, משפט, צבעים, דוגמה ומה נכנס לחבילה." },
    { n: "03", title: "היא מכינה ביד", text: "כל פריט מעוצב ונחתך במיוחד בשבילכם, נארז יפה, והמסירה מתואמת איתכם." },
  ],
};

export const MOMENTS = {
  kicker: "לכל רגע",
  titleStart: "למי",
  titleAccent: "זה?",
  items: [
    { title: "לידה", text: "חבילה שישמרו גם כשהבגד כבר קטן", color: "#f26fa9", ink: "#17110f" },
    { title: "יום הולדת", text: "חולצה, כוס או תיק עם השם שלו", color: "#ff8a1f", ink: "#17110f" },
    { title: "לגננת", text: "תודה שלא נגמרת במגירה", color: "#d8147a", ink: "#ffffff" },
    { title: "לחברה", text: "כוס עם השם שלה, בסגנון שלה", color: "#f9c3d2", ink: "#17110f" },
    { title: "לבית", text: "נרות וצנצנות עם משפט קטן", color: "#f4bba9", ink: "#17110f" },
    { title: "לעצמכם", text: "כי מגיע לכם משהו יפה", color: "#f6b8a2", ink: "#17110f" },
  ],
};

/** Gift finder: one question, a short list of fitting pieces (replaces site search). */
export const FINDER = {
  title: "למי המתנה?",
  lead: "בוחרים למי, ומקבלים את מה שהכי מתאים מהשולחן של עדי.",
  options: [
    { id: "baby", label: "לתינוק או לתינוקת", products: ["bundle-little-miss", "onesie-lion"] },
    { id: "friend", label: "לחברה", products: ["cup-leopard", "sleep-mask", "tote-gold"] },
    { id: "teacher", label: "לגננת או למורה", products: ["cup-daisies", "tote-gold", "candle-jar"] },
    { id: "home", label: "לבית", products: ["candle-jar", "cup-daisies"] },
    { id: "me", label: "לעצמי", products: ["cup-leopard", "sleep-mask"] },
  ],
};

export const FAQ = {
  kicker: "שאלות",
  titleStart: "לפני שכותבים",
  titleAccent: "לעדי",
  items: [
    { q: "אפשר לבקש כל שם או משפט?", a: "כן. שם, כינוי, משפט קצר או תאריך, בעברית או באנגלית. עדי תעזור לבחור כתב שיתאים לפריט." },
    { q: "אפשר לשלב כמה פריטים בחבילה אחת?", a: "בדיוק בשביל זה יש את הקופסה. בונים חבילה, שולחים לעדי, והיא מתאימה אותה איתכם." },
    { q: "כמה זה עולה?", a: "מחירים בפנייה אישית, כל פריט מותאם במיוחד בשבילכם. המחיר תלוי בפריטים, בכמות ובעיצוב, אז שלחו לעדי מה בניתם ותקבלו הצעה מסודרת." },
    { q: "כמה זמן לוקח להכין?", a: "תלוי בהזמנה ובעומס. כדאי לפנות מוקדם, במיוחד לפני לידה או אירוע, ועדי תגיד לכם מתי זה יהיה מוכן." },
    { q: "איך מקבלים את המתנה?", a: "איסוף מחריש או משלוח, בתיאום ישיר עם עדי לפי מה שנוח לכם." },
    // TODO(Adi): replace with real lead times once she decides them.
    { q: "מה זמני האספקה?", a: "זמן ההכנה והאספקה משתנה לפי סוג ההזמנה והעונה. עדי תעדכן אתכם על מועד מדויק כבר בשיחה הראשונה." },
  ],
};

export const CONTACT = {
  titleStart: "יש לכם רעיון?",
  titleAccent: "בואו נעטוף אותו.",
  lead: "כתבו לעדי מה אתם מחפשים, למי זה ולאיזה רגע. היא תחזור אליכם עם רעיונות.",
};
