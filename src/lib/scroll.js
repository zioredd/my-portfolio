import { prefersStill } from "./motion.js";

// Scroll to a section and make sure we actually get there. Machines load as
// they come near and can change the page's height on the way past, so check the
// landing and correct it, unless the visitor has taken over.
export function goToSection(id, smooth) {
  const el = document.getElementById(id);
  if (!el) return;
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  let done = false;
  const stop = () => {
    done = true;
    events.forEach((e) => removeEventListener(e, stop));
  };
  events.forEach((e) => addEventListener(e, stop, { passive: true }));

  el.scrollIntoView({ behavior: smooth && !prefersStill() ? "smooth" : "auto" });
  let last = -1;
  let checks = 0;
  const settle = () => {
    if (done) return;
    const y = scrollY;
    if (y === last) {
      if (Math.abs(el.getBoundingClientRect().top) > 2) el.scrollIntoView({ behavior: "auto" });
      if (++checks > 6) return stop();
    }
    last = y;
    setTimeout(settle, 140);
  };
  setTimeout(settle, 140);
}
