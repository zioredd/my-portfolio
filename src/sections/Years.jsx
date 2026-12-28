import { useState } from "react";
import { useCopy, useLang } from "../lib/i18n.jsx";
import { FIRST, NOW, YEARS, during, pack } from "../content/years.js";
import s from "./Years.module.css";

const copy = {
  en: {
    title: "Two careers at the same time",
    intro: "Software and AI were never one after the other. Drag through the months to see what overlapped.",
    slider: "Month",
    tracks: { software: "Software", ai: "AI", study: "Studying" },
    sentence: (when, list) => ({ before: `In ${when} I was `, list, after: "." }),
    now: (list) => ({ before: "Right now I'm ", list, after: "." }),
    join: ", and ",
    gap: "between projects, and practising",
    also: "I also worked on the Star Ride backend during 2024. I've finished the first course of Andrew Ng's Machine Learning Specialization and I'm on the second.",
  },
  am: {
    title: "ሁለት ሙያዎች በአንድ ጊዜ",
    intro: "ሶፍትዌር እና AI አንዱ ከሌላው በኋላ የመጡ አይደሉም። ምን እንደተደራረበ ለማየት ወራቱን ይጎትቱ።",
    slider: "ወር",
    tracks: { software: "ሶፍትዌር", ai: "AI", study: "ትምህርት" },
    sentence: (when, list) => ({ before: `በ${when} `, list, after: " ነበር።" }),
    now: (list) => ({ before: "በአሁኑ ጊዜ ", list, after: " ነው።" }),
    join: "፣ እንዲሁም ",
    gap: "በፕሮጀክቶች መካከል ሆኜ እለማመድ",
    also: "በ2024 በStar Ride ባክኤንድ ላይም ሠርቻለሁ። የAndrew Ng የMachine Learning Specialization የመጀመሪያውን ኮርስ ጨርሼ ሁለተኛውን በመማር ላይ ነኝ።",
  },
};

const SPAN = NOW - FIRST + 1;
const pct = (month) => ((month - FIRST) / SPAN) * 100;
const TRACKS = ["software", "ai", "study"].map((id) => ({ id, jobs: pack(YEARS.filter((j) => j.track === id)) }));

export default function Years() {
  const c = useCopy(copy);
  const { lang } = useLang();
  const [month, setMonth] = useState(FIRST + 26);
  const current = during(month);
  const list = current.map((j) => j.doing[lang]);
  const when = new Date(2020, month).toLocaleDateString(lang === "am" ? "am-ET" : "en", { month: "long", year: "numeric", calendar: "gregory" });
  const joined = list.length > 1 ? `${list.slice(0, -1).join(lang === "am" ? "፣ " : ", ")}${c.join}${list.at(-1)}` : list[0] ?? c.gap;
  const line = month === NOW ? c.now(joined) : c.sentence(when, joined);

  return (
    <section id="years" className={s.years} data-ground="var(--chalk)">
      <div className={s.head}>
        <h2>{c.title}</h2>
        <p>{c.intro}</p>
      </div>
      <p className={s.sentence}>
        {line.before}
        <b>{line.list}</b>
        {line.after}
      </p>
      <div className={s.chart} style={{ "--at": `${pct(month) + 50 / SPAN}%` }}>
        <input type="range" min={FIRST} max={NOW} value={month} aria-label={c.slider} aria-valuetext={when} onChange={(e) => setMonth(+e.target.value)} />
        {TRACKS.map(({ id, jobs }) => (
          <div key={id} className={s.track} data-track={id}>
            <h3>{c.tracks[id]}</h3>
            <ul style={{ "--rows": Math.max(...jobs.map((j) => j.row)) + 1, "--jobs": jobs.length }}>
              {jobs.map((j, i) => {
                const from = Math.max(j.from, FIRST);
                const to = (j.to ?? NOW) + 1;
                return (
                  <li key={j.name} data-on={j.from <= month && (j.to ?? NOW) >= month} data-tight={to - from < 4} data-late={pct(from) > 85} data-half={pct(from) + pct(to) > 95 ? "right" : "left"} style={{ left: `${pct(from)}%`, width: `${pct(to) - pct(from)}%`, "--row": j.row, "--solo": i }}>
                    <span>{j.name}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <ol className={s.scale} aria-hidden="true">
          {[2023, 2024, 2025, 2026].map((y) => (
            <li key={y}>{y}</li>
          ))}
        </ol>
      </div>
      <p className={s.also}>{c.also}</p>
    </section>
  );
}
