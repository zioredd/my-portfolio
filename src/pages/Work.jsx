import { useState } from "react";
import { MORE, WORK } from "../content/work.js";
import { useCopy, useT } from "../lib/i18n.jsx";
import { useTitle } from "../lib/title.js";
import { Choice } from "../ui/Button.jsx";
import { PageLink } from "../ui/Transition.jsx";
import s from "./Work.module.css";

const copy = {
  en: { title: "All work", filter: "Show", all: "Everything", software: "Software", ai: "AI", live: "Runs here", out: "Opens in a new tab" },
  am: { title: "ሁሉም ሥራዎች", filter: "አሳይ", all: "ሁሉንም", software: "ሶፍትዌር", ai: "AI", live: "እዚህ ይሠራል", out: "በአዲስ ትር ይከፈታል" },
};

export default function Work() {
  const c = useCopy(copy);
  const t = useT();
  const [kind, setKind] = useState("all");
  useTitle(c.title);
  const rows = [...WORK, ...MORE].filter((w) => kind === "all" || w.kind === kind);

  return (
    <main id="content" className={s.work} data-ground="var(--chalk)">
      <h1>{c.title}</h1>
      <Choice label={c.filter} value={kind} onChange={setKind} options={["all", "software", "ai"].map((k) => ({ value: k, label: c[k] }))} />
      <ul className={s.list}>
        {rows.map((w) => {
          const title = t(w.title);
          const inside = (
            <>
              <b>{title}</b>
              <span>{t(w.what ?? w.line)}</span>
              <small>{t(w.year)}</small>
            </>
          );
          const paint = { "--row": w.ground === "var(--chalk)" ? "var(--sun)" : w.ground, "--row-text": w.ground === "var(--chalk)" ? "var(--ink)" : w.text ?? "var(--ink)" };
          return (
            <li key={title} style={paint}>
              {w.slug ? (
                <PageLink to={`/work/${w.slug}`}>{inside}</PageLink>
              ) : w.link ? (
                <a href={w.link} target="_blank" rel="noreferrer">
                  {inside}
                  <span className="visually-hidden">{c.out}</span>
                </a>
              ) : (
                <div>{inside}</div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
