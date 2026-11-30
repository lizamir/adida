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
};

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
