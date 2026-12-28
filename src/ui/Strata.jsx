import { useMemo } from "react";
import { useScrollProgress } from "../lib/motion.js";
import s from "./Strata.module.css";

const W = 1440;

// One contour line: a few sines, offset per band so neighbours nearly touch in
// places and open up in others, like the rings around the hero letters.
const line = (seed, y, amp) => {
  const at = (x) =>
    y +
    amp *
      (Math.sin((x / W) * 5.1 + seed) * 0.55 +
        Math.sin((x / W) * 11.3 + seed * 2.7) * 0.3 +
        Math.sin((x / W) * 2.2 + seed * 0.6) * 0.5);
  let d = `M0 ${at(0).toFixed(1)}`;
  for (let x = 48; x <= W; x += 48) d += `L${x} ${at(x).toFixed(1)}`;
  return `${d}V900H0Z`;
};

// The boundary between two layers of the page. Bands drift at different speeds
// as you scroll through, so the layers feel stacked rather than butted together.
export default function Strata({ from, to, bands = ["var(--rose)", "var(--flame)"], seed = 1 }) {
  const all = useMemo(() => [...bands, to], [bands, to]);
  const ref = useScrollProgress((p, el) => {
    const paths = el.querySelectorAll("path");
    paths.forEach((path, i) => {
      const lag = (paths.length - i) * 46;
      path.style.transform = `translateY(${((0.5 - p) * lag).toFixed(1)}px)`;
    });
  });
  return (
    <div className={s.strata} style={{ background: from }} ref={ref} aria-hidden="true">
      <svg viewBox={`0 0 ${W} 260`} preserveAspectRatio="none">
        {all.map((fill, i) => (
          <path key={i} d={line(seed + i * 0.22, 84 + i * 40, 34 - i * 4)} style={{ fill }} />
        ))}
      </svg>
    </div>
  );
}
