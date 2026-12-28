import { useMemo, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import Button from "../../ui/Button.jsx";
import { dataset, error, fit } from "./fit.js";
import s from "./Benchmark.module.css";

const MAX = 12;
const copy = {
  en: {
    bend: "How far the curve may bend", degree: (n) => `Degree ${n}`,
    submit: "Run the hidden tests", more: "New problem",
    seen: "Error on the points you can see", hidden: "Error on the hidden points", locked: "Not run yet",
    task: "Thirteen points are yours. Thirty-six are held back. Bend the curve to fit, then submit it.",
    verdict: {
      best: "That's the best any degree can do on the hidden points.",
      good: (n) => `Close. Degree ${n} does slightly better on the hidden points.`,
      over: (n) => `It learned the noise. It fits what you could see and misses what you couldn't. Degree ${n} would have won.`,
      under: (n) => `Too stiff to follow the pattern. Degree ${n} would have won.`,
    },
    chart: "Scatter of the data with your curve through it", bars: "Hidden error for each degree, lower is better",
  },
  am: {
    bend: "መስመሩ ምን ያህል ይታጠፍ", degree: (n) => `ደረጃ ${n}`,
    submit: "የተደበቁትን ፈተናዎች አሂድ", more: "አዲስ ጥያቄ",
    seen: "በሚያዩዋቸው ነጥቦች ላይ ያለ ስህተት", hidden: "በተደበቁት ነጥቦች ላይ ያለ ስህተት", locked: "ገና አልተሞከረም",
    task: "አሥራ ሦስት ነጥቦች የእርስዎ ናቸው። ሠላሳ ስድስቱ ተደብቀዋል። መስመሩን እንዲገጥም ያጥፉት፣ ከዚያ ያስገቡት።",
    verdict: {
      best: "በተደበቁት ነጥቦች ላይ ከዚህ የተሻለ ደረጃ የለም።",
      good: (n) => `ተቃርበዋል። ደረጃ ${n} በተደበቁት ነጥቦች ላይ በጥቂቱ ይሻላል።`,
      over: (n) => `ረብሻውን ነው የተማረው። የታየውን ይገጥማል፣ ያልታየውን ይስታል። ደረጃ ${n} ያሸንፍ ነበር።`,
      under: (n) => `ቅርጹን ለመከተል በጣም ግትር ነው። ደረጃ ${n} ያሸንፍ ነበር።`,
    },
    chart: "ነጥቦቹ እና በመካከላቸው የሚያልፈው የእርስዎ መስመር", bars: "የእያንዳንዱ ደረጃ ስህተት በተደበቁት ነጥቦች ላይ፣ ያነሰ ይሻላል",
  },
};

const X = (x) => ((x + 1) / 2) * 800;
const Y = (y) => 230 - y * 175;

export default function Benchmark() {
  const c = useCopy(copy);
  const [seed, setSeed] = useState(3);
  const [degree, setDegree] = useState(1);
  const [ran, setRan] = useState(false);
  const data = useMemo(() => dataset(seed), [seed]);
  const scores = useMemo(
    () =>
      Array.from({ length: MAX }, (_, i) => {
        const f = fit(data.seen, i + 1);
        return { degree: i + 1, seen: error(f, data.seen), hidden: error(f, data.hidden) };
      }),
    [data],
  );
  const curve = useMemo(() => {
    const f = fit(data.seen, degree);
    let d = "";
    for (let i = 0; i <= 240; i++) {
      const x = -1 + i / 120;
      d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Math.max(-400, Math.min(900, Y(f(x)))).toFixed(1)}`;
    }
    return d;
  }, [data, degree]);

  const mine = scores[degree - 1];
  const best = scores.reduce((a, b) => (b.hidden < a.hidden ? b : a));
  let verdict = "";
  if (ran) {
    if (best.degree === degree) verdict = c.verdict.best;
    else if (mine.hidden < best.hidden * 1.12) verdict = c.verdict.good(best.degree);
    else verdict = c.verdict[degree > best.degree ? "over" : "under"](best.degree);
  }

  return (
    <div className={s.benchmark}>
      <svg className={s.plot} viewBox="0 0 800 460" role="img" aria-label={c.chart}>
        <g className={s.hidden} data-on={ran}>
          {data.hidden.map(([x, y], i) => (
            <circle key={i} cx={X(x)} cy={Y(y)} r="7" style={{ transitionDelay: `${i * 14}ms` }} />
          ))}
        </g>
        <path d={curve} />
        {data.seen.map(([x, y], i) => (
          <circle key={i} className={s.seen} cx={X(x)} cy={Y(y)} r="10" />
        ))}
      </svg>

      <div className={s.desk}>
        <p>{c.task}</p>
        <label>
          <span>
            {c.bend} <b>{c.degree(degree)}</b>
          </span>
          <input type="range" min="1" max={MAX} value={degree} aria-valuetext={c.degree(degree)} onChange={(e) => {
            setDegree(+e.target.value);
            setRan(false);
          }} />
        </label>
        <dl>
          <div>
            <dt>{c.seen}</dt>
            <dd>{mine.seen.toFixed(3)}</dd>
          </div>
          <div>
            <dt>{c.hidden}</dt>
            <dd>{ran ? mine.hidden.toFixed(3) : c.locked}</dd>
          </div>
        </dl>
        <div className={s.actions}>
          <Button disabled={ran} onClick={() => setRan(true)}>
            {c.submit}
          </Button>
          <Button
            quiet
            onClick={() => {
              setSeed(seed + 1);
              setRan(false);
              setDegree(1);
            }}
          >
            {c.more}
          </Button>
        </div>
        <div className={s.after} aria-live="polite">
          {ran ? (
            <>
              <p>{verdict}</p>
              <figure>
                <div className={s.bars} aria-hidden="true">
                  {scores.map((x) => (
                    <i key={x.degree} data-mine={x.degree === degree} style={{ height: `${Math.min(100, (best.hidden / x.hidden) ** -1 * 26)}%` }}>
                      <span>{x.degree}</span>
                    </i>
                  ))}
                </div>
                <figcaption>{c.bars}</figcaption>
              </figure>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
