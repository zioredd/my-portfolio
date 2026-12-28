import { useParams } from "react-router-dom";
import { WORK, bySlug } from "../content/work.js";
import { useCopy, useT } from "../lib/i18n.jsx";
import { useTitle } from "../lib/title.js";
import Machine from "../ui/Machine.jsx";
import Strata from "../ui/Strata.jsx";
import { PageLink } from "../ui/Transition.jsx";
import Missing from "./Missing.jsx";
import s from "./Case.module.css";

const copy = {
  en: { hard: "What made it hard", built: "What I built", stack: "Built with", visit: "Visit the site", next: "Next project" },
  am: { hard: "ከባድ ያደረገው", built: "የገነባሁት", stack: "የተገነባበት", visit: "ድረ-ገጹን ጎብኝ", next: "ቀጣይ ፕሮጀክት" },
};

export default function Case() {
  const { slug } = useParams();
  const work = bySlug(slug);
  return work ? <Story key={slug} work={work} /> : <Missing />;
}

function Story({ work }) {
  const c = useCopy(copy);
  const t = useT();
  const title = t(work.title);
  useTitle(title);
  const next = WORK[(WORK.indexOf(work) + 1) % WORK.length];
  const paint = { background: work.ground, color: work.text };

  return (
    <main id="content">
      <div className={s.top} style={paint} data-ground={work.ground} data-text={work.text}>
        <h1 style={{ "--letters": Math.max(8, [...title].length) }}>{title}</h1>
        <div className={s.facts}>
          <p className={s.line}>{t(work.line)}</p>
          <p>
            {t(work.role)}, {t(work.year)}.{" "}
            {work.link ? (
              <a href={work.link} target="_blank" rel="noreferrer">
                {c.visit}
              </a>
            ) : null}
          </p>
        </div>
        <p className={s.try}>{t(work.try)}</p>
        <div className={work.bleed ? undefined : s.machine}>
          <Machine work={work} />
        </div>
      </div>
      <Strata from={work.ground} to="var(--chalk)" bands={work.ground === "var(--flame)" ? ["var(--ink)", "var(--rose)"] : ["var(--sun)", "var(--flame)"]} seed={5} />
      <div className={s.story} data-ground="var(--chalk)">
        <section>
          <h2>{c.hard}</h2>
          <p className={s.hard}>{t(work.hard)}</p>
        </section>
        <section>
          <h2>{c.built}</h2>
          <ul>
            {t(work.built).map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{c.stack}</h2>
          <p>{work.stack}.</p>
        </section>
      </div>
      <PageLink to={`/work/${next.slug}`} className={s.next} style={{ background: next.ground === "var(--chalk)" ? "var(--sun)" : next.ground, color: next.text }}>
        <span>{c.next}</span>
        <b>{t(next.title)}</b>
      </PageLink>
    </main>
  );
}
