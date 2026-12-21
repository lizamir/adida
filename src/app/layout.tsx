import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Amatic_SC, Fredoka } from "next/font/google";
import "./globals.css";
import "./sections.css";

const ribua = localFont({
  src: [
    { path: "./fonts/Ribua-Thin.woff2", weight: "100" },
    { path: "./fonts/Ribua-Light.woff2", weight: "300" },
    { path: "./fonts/Ribua-Medium.woff2", weight: "500" },
    { path: "./fonts/Ribua-Black.woff2", weight: "900" },
  ],
  variable: "--font-ribua",
  display: "swap",
});
const ribuaText = localFont({
  src: [
    { path: "./fonts/RibuaText-Regular.woff2", weight: "400" },
    { path: "./fonts/RibuaText-SemiBold.woff2", weight: "600" },
  ],
  variable: "--font-ribua-text",
  display: "swap",
});
const hand = Amatic_SC({ subsets: ["hebrew", "latin"], weight: ["700"], variable: "--font-hand", display: "swap" });
const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-fredoka", display: "swap" });

export const metadata: Metadata = {
  title: "Adida · מתנות אישיות בעבודת יד",
  description: "מתנות עם שם, משפט או כינוי, בעבודת יד. רואים הדמיה באתר לפני שמזמינים, ומקבלים תוך שבוע. משלוח לכל הארץ.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#faf5ef" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning className={`${ribua.variable} ${ribuaText.variable} ${fredoka.variable} ${hand.variable}`}>
      <body>
        {/* marks that JS runs, so sections only start hidden when they can be revealed */}
        <Script id="js-flag" strategy="beforeInteractive">{`document.documentElement.classList.add('js')`}</Script>
        {children}
      </body>
    </html>
  );
}
