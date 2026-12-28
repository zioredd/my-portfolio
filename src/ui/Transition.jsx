import { createContext, useCallback, useContext, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { prefersStill } from "../lib/motion.js";
import s from "./Transition.module.css";

const Go = createContext(null);
const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";

// Three contour bands rise over the page, the route changes underneath, and
// they carry on up. Same shape and order as the rings around the hero letters.
export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const root = useRef(null);
  const busy = useRef(false);

  const go = useCallback(
    async (to) => {
      if (busy.current) return;
      if (prefersStill()) {
        navigate(to);
        return;
      }
      busy.current = true;
      const bands = [...root.current.children];
      const run = (from, till, stagger) =>
        Promise.all(
          bands.map(
            (el, i) =>
              el.animate([{ transform: `translateY(${from})` }, { transform: `translateY(${till})` }], {
                duration: 480,
                delay: stagger[i],
                easing: EASE,
                fill: "both",
              }).finished,
          ),
        );
      try {
        await run("115%", "0%", [0, 70, 140]);
        navigate(to);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await run("0%", "-115%", [140, 70, 0]);
      } finally {
        bands.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
        busy.current = false;
      }
    },
    [navigate],
  );

  return (
    <Go.Provider value={go}>
      {children}
      <div className={s.bands} ref={root} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </Go.Provider>
  );
}

export function PageLink({ to, onClick, children, ...rest }) {
  const go = useContext(Go);
  return (
    <Link
      to={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        go(to);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
