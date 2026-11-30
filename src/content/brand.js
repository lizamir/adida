// Business facts. Phone and email are taken from Adi's own packaging sticker.
// TODO(confirm with Adi): delivery/pickup area, lead times, Instagram handle.
export const BRAND = {
  name: "Adida",
  owner: "עדי",
  tagline: "מתנות ממותגות בעבודת יד",
  phoneDisplay: "050-7257190",
  phoneIntl: "972507257190",
  email: "Adistrasler@gmail.com",
  area: "חריש",
  // TODO(Adi): add her Instagram URL when the page is ready; the link appears automatically.
  instagram: "",
  // TODO(Adi): confirm pickup/shipping details.
  delivery: "איסוף מחריש או משלוח, בתיאום אישי",
};

/**
 * Real customer orders (photos of delivered gifts). Empty for now: the gallery
 * section only renders once Adi adds items like { src, alt }.
 */
export const REAL_ORDERS = [];

// Adi's own words (Nov 2026), lightly edited.
export const ABOUT = {
  kicker: "נעים להכיר",
  title: "אני עדי,",
  titleAccent: "ומאחורי כל מתנה יש סיפור.",
  text: "נשואה לאיציק ואמא לשלושה מתוקים: מאיה, גיל ורז. אני אוהבת את החיים, אוהבת ליהנות, ואוהבת להפוך כל רגע לחוויה אישית, ממותגת ומרגשת. ביום־יום אני עובדת סוציאלית, ומשם מגיעה האהבה שלי לאנשים: להקשיב, להבין מה באמת חשוב לכם, ולתרגם את זה למתנה שמרגישה שנעשתה רק בשבילכם. כל פריט ב־Adida מעוצב ונעשה אצלי ביד, בחריש.",
};

/** Builds a wa.me link with a prefilled Hebrew message. */
export function whatsappLink(text) {
  return `https://wa.me/${BRAND.phoneIntl}?text=${encodeURIComponent(text)}`;
}
