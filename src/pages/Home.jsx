import { Fragment } from "react";
import { LAYERS } from "../content/layers.js";
import { useTitle } from "../lib/title.js";
import Strata from "../ui/Strata.jsx";
import Hero from "../sections/Hero.jsx";
import Intro from "../sections/Intro.jsx";
import Layer from "../sections/Layer.jsx";
import Years from "../sections/Years.jsx";
import Contact from "../sections/Contact.jsx";

// What shows between one ground and the next. Each pair is picked so that no
// band repeats the colour above or below it.
const BANDS = {
  hero: ["var(--rose)", "var(--flame)"],
  services: ["var(--sun)", "var(--flame)"],
  data: ["var(--sun)", "var(--flame)"],
  models: ["var(--sun)", "var(--rose)"],
  years: ["var(--ink)", "var(--rose)"],
  contact: ["var(--ink)", "var(--flame)"],
};

export default function Home() {
  useTitle();
  return (
    <main id="content">
      <Hero />
      <Strata from="var(--sun)" to="var(--chalk)" bands={BANDS.hero} seed={2} />
      <Intro />
      {LAYERS.map((layer, i) => (
        <Fragment key={layer.id}>
          {i ? <Strata from={LAYERS[i - 1].ground} to={layer.ground} bands={BANDS[layer.id]} seed={i * 2.3 + 1} /> : null}
          <Layer layer={layer} />
        </Fragment>
      ))}
      <Strata from="var(--flame)" to="var(--chalk)" bands={BANDS.years} seed={9} />
      <Years />
      <Strata from="var(--chalk)" to="var(--sun)" bands={BANDS.contact} seed={12} />
      <Contact />
    </main>
  );
}
