import { useCopy, useT } from "../lib/i18n.jsx";
import Machine from "../ui/Machine.jsx";
import { PageLink } from "../ui/Transition.jsx";
import s from "./Scene.module.css";

const copy = { en: { more: "How it was built", visit: "Visit the site" }, am: { more: "እንዴት እንደተገነባ", visit: "ድረ-ገጹን ጎብኝ" } };

export default function Scene({ work, flip }) {
  const c = useCopy(copy);
  const t = useT();
  const title = t(work.title);
  return (
    <article className={s.scene} data-flip={flip} data-bleed={!!work.bleed}>
      <header className={s.head}>
        <h3>{title}</h3>
        <div className={s.about}>
          <p>{t(work.line)}</p>
          <p className={s.links}>
            <PageLink to={`/work/${work.slug}`} aria-label={`${c.more}: ${title}`}>
              {c.more}
            </PageLink>
            {work.link ? (
              <a href={work.link} target="_blank" rel="noreferrer" aria-label={`${c.visit}: ${title}`}>
                {c.visit}
              </a>
            ) : null}
          </p>
        </div>
      </header>
      <p className={s.try}>{t(work.try)}</p>
      <div className={work.bleed ? undefined : s.machine}>
        <Machine work={work} />
      </div>
    </article>
  );
}
