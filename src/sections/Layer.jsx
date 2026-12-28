import { useLayoutEffect } from "react";
import { useLang } from "../lib/i18n.jsx";
import { clamp, useScrollProgress } from "../lib/motion.js";
import { bySlug } from "../content/work.js";
import Scene from "./Scene.jsx";
import s from "./Layer.module.css";

// The layer's name starts condensed and spreads to the full width of the page
// as it arrives, using the typeface's own width axis.
function DepthWord({ children }) {
  const ref = useScrollProgress((p, el) => {
    const t = clamp((p - 0.05) / 0.5);
    const eased = 1 - (1 - t) ** 3;
    el.firstChild.style.fontStretch = `${(50 + eased * 100).toFixed(1)}%`;
  });

  // Size it so that its widest setting is exactly as wide as the page.
  useLayoutEffect(() => {
    const box = ref.current;
    const h2 = box.firstChild;
    const fit = () => {
      const now = h2.style.fontStretch;
      h2.style.fontStretch = "150%";
      h2.style.fontSize = "100px";
      const wide = h2.getBoundingClientRect().width;
      const room = box.clientWidth - 2 * parseFloat(getComputedStyle(box).paddingLeft);
      h2.style.fontSize = `${Math.min((room / wide) * 100, innerHeight * 0.5).toFixed(2)}px`;
      h2.style.fontStretch = now;
    };
    fit();
    let alive = true;
    document.fonts.ready.then(() => alive && fit());
    addEventListener("resize", fit);
    return () => {
      alive = false;
      removeEventListener("resize", fit);
    };
  }, [children, ref]);

  return (
    <div className={s.word} ref={ref}>
      <h2>{children}</h2>
    </div>
  );
}

export default function Layer({ layer }) {
  const { lang } = useLang();
  return (
    <section id={layer.id} className={s.layer} data-ground={layer.ground} data-text={layer.text} data-layer={layer.id} style={{ background: layer.ground, color: layer.text }}>
      <DepthWord>{layer.name[lang]}</DepthWord>
      <p className={s.line}>{layer.line[lang]}</p>
      {layer.projects.map((slug, i) => (
        <Scene key={slug} work={bySlug(slug)} flip={i % 2 === 1} />
      ))}
    </section>
  );
}
