import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { preload } from "react-dom";
import { Frank_Ruhl_Libre, Fredoka, Gveret_Levin, Playpen_Sans_Hebrew, Rubik } from "next/font/google";
import "./globals.css";
import "./scene.css";
import "./shop.css";

const ribua = localFont({
  src: [
    { path: "./fonts/Ribua-Light.woff2", weight: "300" },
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
const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-fredoka", display: "swap" });

// the four letterings for the name on the gift (lib/personal.ts); loaded only when shown
const nfSoft = Playpen_Sans_Hebrew({ subsets: ["hebrew"], weight: "300", variable: "--nf-soft", display: "swap" });
const nfHappy = Gveret_Levin({ subsets: ["hebrew", "latin"], weight: "400", variable: "--nf-happy", display: "swap", preload: false });
const nfClean = Rubik({ subsets: ["hebrew", "latin"], weight: "300", variable: "--nf-clean", display: "swap", preload: false });
const nfClassic = Frank_Ruhl_Libre({ subsets: ["hebrew", "latin"], weight: "300", variable: "--nf-classic", display: "swap", preload: false });

const title = "Adida · מתנות אישיות בעבודת יד";
export const metadata: Metadata = {
  metadataBase: new URL("https://lizhajage.co.il"),
  title,
  openGraph: { title, description: "מתנה שאין לה תאומה. כותבים שם, ורואים אותו על המתנה.", locale: "he_IL", type: "website", siteName: "Adida" },
  twitter: { card: "summary_large_image" },
  description: "מתנות עם שם, משפט או כינוי, בעבודת יד. רואים הדמיה באתר לפני שמזמינים, ומקבלים תוך שבוע. משלוח לכל הארץ.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#c4203b" };

// the pictures the CSS uses, with the folder the site is served from (Next does not add it inside CSS)
const base = process.env.NEXT_PUBLIC_BASE ?? "";
const pictures = Object.fromEntries(["bow", "linen", "ribbon-top", "ribbon-bottom", "ribbon-left", "ribbon-right", "satin", "satin-down"].map((n) => [`--img-${n}`, `url(${base}/img/world/${n}.webp)`]));

export default function RootLayout({ children }: LayoutProps<"/">) {
  preload(`${base}/img/world/bow.webp`, { as: "image", fetchPriority: "high" });
  return (
    <html lang="he" dir="rtl" style={pictures as React.CSSProperties} suppressHydrationWarning className={`${ribua.variable} ${ribuaText.variable} ${fredoka.variable} ${nfSoft.variable} ${nfHappy.variable} ${nfClean.variable} ${nfClassic.variable}`}>
      <body>
        {/* marks that JS runs, so sections only start hidden when they can be revealed */}
        <Script id="js-flag" strategy="beforeInteractive">{`document.documentElement.classList.add('js')`}</Script>
        {children}
      </body>
    </html>
  );
}
