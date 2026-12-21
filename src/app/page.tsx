import { Header } from "@/components/Header";
import { GiftHero } from "@/components/GiftHero";
import { Intro } from "@/components/Intro";
import { BoxStage, NameStage, OccasionStage, Reveal } from "@/components/Showcase";
import { About, Bulk, Closing, Footer } from "@/components/Outro";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">דלגו לתוכן</a>
      <Intro />
      <Header />
      <main id="main">
        <GiftHero />
        <OccasionStage />
        <NameStage />
        <BoxStage />
        <About />
        <Bulk />
        <Closing />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
