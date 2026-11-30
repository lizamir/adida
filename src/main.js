// Entry: styles, then each section renders itself from the content files.
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components/buttons.css";
import "./styles/components/controls.css";
import "./styles/components/header.css";
import "./styles/components/a11y.css";
import "./styles/sections/store.css";
import "./styles/components/customizer.css";
import "./styles/sections/cups.css";
import "./styles/components/motion.css";
import "./styles/sections/studio.css";
import "./styles/sections/collection.css";
import "./styles/sections/info.css";
import "./styles/components/a11y-touch.css";

import { $ } from "./lib/dom.js";
import { renderHeader } from "./sections/header.js";
import { renderStore } from "./sections/store.js";
import { renderCups } from "./sections/cups.js";
import { initMotion } from "./sections/motion.js";
import { renderStudio } from "./sections/studio.js";
import { renderCollection } from "./sections/collection.js";
import { renderProcess, renderMoments, renderFaq, renderFooter } from "./sections/info.js";
import { initReveal } from "./lib/reveal.js";
import { initA11y } from "./lib/a11y.js";

renderHeader($(".header"));
renderStore($("#top"));
renderCups($("#cups"));
renderCollection($("#collection"));
renderStudio($("#studio"));
renderProcess($("#how"));
renderMoments($("#moments"));
renderFaq($("#faq"));
renderFooter($(".footer"));
initA11y();
initReveal();
initMotion();
