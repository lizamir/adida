import { Crowd } from "@/components/world/Crowd";
import { Header } from "@/components/world/Header";
import { Loader } from "@/components/world/Loader";
import { Packing } from "@/components/world/Packing";
import { Shop } from "@/components/world/Shop";
import { Stage } from "@/components/world/Stage";
import { Faq, Footer, Listen, Steps } from "@/components/world/Story";
import { Thanks } from "@/components/world/Thanks";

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
        <Packing />
      </main>
      <Footer />
    </>
  );
}
