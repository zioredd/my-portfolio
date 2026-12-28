import { useCopy, useLang } from "../lib/i18n.jsx";
import { goToSection } from "../lib/scroll.js";
import { LAYERS } from "../content/layers.js";
import { bySlug } from "../content/work.js";
import s from "./Intro.module.css";

const copy = {
  en: {
    a: "Most products are built in layers, and I like all of them. This page goes down the way a product does: what people see, the services behind it, the data underneath, and the models at the bottom.",
    b: "At each depth there are projects I've worked on, with the hard part of each rebuilt as something you can run. Press things. They won't break, and a few are designed to let you try.",
    c: "I studied biomedical engineering, and I build for restaurants, artists, spice shops and AI labs.",
    alt: "Zior Ezedin, smiling, in a dark blazer and white shirt",
    index: "The layers of this page",
  },
  am: {
    a: "አብዛኞቹ ምርቶች በንብርብር ይገነባሉ፣ እኔም ሁሉንም እወዳቸዋለሁ። ይህ ገጽ እንደ ምርት ወደ ታች ይወርዳል፦ ሰዎች የሚያዩት፣ ከጀርባው ያሉት አገልግሎቶች፣ ከሥሩ ያለው ዳታ፣ እና ከታች ያሉት ሞዴሎች።",
    b: "በእያንዳንዱ ጥልቀት የሠራኋቸው ፕሮጀክቶች አሉ፤ የእያንዳንዱ ከባድ ክፍል ሊያንቀሳቅሱት በሚችሉት መልኩ እንደገና ተገንብቷል። ይጫኑ። አይበላሹም፣ አንዳንዶቹም እንዲሞክሩ ተብለው የተሠሩ ናቸው።",
    c: "ባዮሜዲካል ምህንድስና ተምሬያለሁ፤ ለሬስቶራንቶች፣ ለሠዓሊዎች፣ ለቅመም ሱቆች እና ለAI ቤተ-ሙከራዎች እገነባለሁ።",
    alt: "ዚኦር ኢዘዲን፣ ጥቁር ኮት እና ነጭ ሸሚዝ ለብሶ ፈገግ ብሎ",
    index: "የዚህ ገጽ ንብርብሮች",
  },
};

export default function Intro() {
  const c = useCopy(copy);
  const { lang } = useLang();
  return (
    <section className={s.intro} data-ground="var(--chalk)">
      <p className={s.lead}>{c.a}</p>
      <div className={s.side}>
        <div className={s.photo}>
          <img src="/zior.webp" width="224" height="276" alt={c.alt} loading="lazy" />
        </div>
        <p>{c.c}</p>
      </div>
      <p className={s.how}>{c.b}</p>
      <nav className={s.core} aria-label={c.index}>
        {LAYERS.map((l) => (
          <a key={l.id} href={`#${l.id}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              history.replaceState(history.state, "", `#${l.id}`);
              goToSection(l.id, true);
            }} className={s[l.id]}>
            <b>{l.name[lang]}</b>
            <span>
              {l.projects
                .map((p) => bySlug(p).title)
                .map((t) => (typeof t === "string" ? t : t[lang]))
                .join(", ")}
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
}
