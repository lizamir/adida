// Business facts used across the site. Change them here only.
export const PHONE_INTL = "972507257190";
export const INSTAGRAM = "adistras23";

// Launch sale: 30% for one month from go-live. Set LAUNCH_END on the day the site goes live.
export const LAUNCH_END = new Date("2027-01-31T23:59:59+02:00");
export const SALE = 0.3;
export const saleOn = (now = new Date()) => now < LAUNCH_END;
export const salePrice = (p: number) => Math.floor(p * (1 - SALE));

export const waLink = (text: string) => `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(text)}`;

export const fmtDate = (d: Date) =>
  d.toLocaleDateString("he-IL", { day: "numeric", month: "numeric", timeZone: "Asia/Jerusalem" });
