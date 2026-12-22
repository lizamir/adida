import { Header } from "@/components/world/Header";
import { Loader } from "@/components/world/Loader";
import { Shop } from "@/components/world/Shop";
import { Stage } from "@/components/world/Stage";
import { Close, Crowd, Faq, Footer, Listen, Steps, Thanks } from "@/components/world/Story";

// The home page, round 25 (Liz, 22.12): the site is a gift, and one long scroll flies through its rooms.
export default function Home() {
  return (
    <>
      <a className="skip" href="#gifts">דלגו לכל המתנות</a>
      <Loader />
      <Header />
      <main id="main">
        <Stage />
        <Shop />
        <Steps />
        <Crowd />
        <Listen />
        <Thanks />
        <Faq />
        <Close />
      </main>
      <Footer />
    </>
  );
}
