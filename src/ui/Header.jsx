import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCopy, useLang } from "../lib/i18n.jsx";
import { goToSection } from "../lib/scroll.js";
import { LAYERS } from "../content/layers.js";
import { PageLink } from "./Transition.jsx";
import s from "./Header.module.css";

const copy = {
  en: { work: "All work", years: "Years", contact: "Contact", menu: "Menu", close: "Close", nav: "Main", lang: "Language" },
  am: { work: "ሁሉም ሥራዎች", years: "ዓመታት", contact: "ያግኙኝ", menu: "ማውጫ", close: "ዝጋ", nav: "ዋና", lang: "ቋንቋ" },
};

// Every section says what it is painted with via data-ground / data-text. The
// header reads whichever one is behind it and repaints itself to match.
function useGround(pathname, setLayer) {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const read = () => {
      frame = 0;
      let current = null;
      for (const el of document.querySelectorAll("[data-ground]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) current = el;
      }
      if (!current) return;
      root.style.setProperty("--ground", current.dataset.ground);
      root.style.setProperty("--on-ground", current.dataset.text || "var(--ink)");
      setLayer(current.dataset.layer || "");
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    queue();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, [pathname, setLayer]);
}

export default function Header() {
  const { pathname } = useLocation();
  const [layer, setLayer] = useState("");
  const [open, setOpen] = useState(false);
  const c = useCopy(copy);
  const { lang, setLang } = useLang();
  useGround(pathname, setLayer);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", esc);
    };
  }, [open]);

  const home = pathname === "/";
  const close = () => setOpen(false);
  // On the home page the depth links are plain scrolling, no transition.
  const jump = (id) => (e) => {
    close();
    if (!home || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.replaceState(history.state, "", `#${id}`);
    // Wait for the menu's scroll lock to lift before moving.
    requestAnimationFrame(() => requestAnimationFrame(() => goToSection(id, true)));
  };

  return (
    <header className={s.header} data-open={open}>
      <PageLink to="/" className={s.name} onClick={close}>
        Zior Ezedin
      </PageLink>

      <button className={s.menu} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? c.close : c.menu}
      </button>

      <nav id="site-nav" className={s.nav} aria-label={c.nav}>
        <ul className={s.depth}>
          {LAYERS.map((l) => (
            <li key={l.id}>
              <PageLink to={`/#${l.id}`} onClick={jump(l.id)} aria-current={layer === l.id ? "true" : undefined}>
                {l.name[lang]}
              </PageLink>
            </li>
          ))}
        </ul>
        <ul className={s.rest}>
          <li>
            <PageLink to="/#years" onClick={jump("years")}>
              {c.years}
            </PageLink>
          </li>
          <li>
            <PageLink to="/work" onClick={close} aria-current={pathname.startsWith("/work") ? "page" : undefined}>
              {c.work}
            </PageLink>
          </li>
          <li>
            <PageLink to="/#contact" onClick={jump("contact")}>
              {c.contact}
            </PageLink>
          </li>
          <li>
            <div className={s.lang} role="group" aria-label={c.lang}>
            <button lang="en" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              English
            </button>
            <button lang="am" aria-pressed={lang === "am"} onClick={() => setLang("am")}>
              አማርኛ
            </button>
            </div>
          </li>
        </ul>
      </nav>
    </header>
  );
}
