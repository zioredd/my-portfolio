import { useEffect, useMemo, useRef, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import Button from "../../ui/Button.jsx";
import { layout, parse, print, reduceOnce, sameEverywhere, size } from "./logic.js";
import s from "./Reducer.module.css";

const SAMPLES = [
  "(a and b) or (a and not b) or (a and false)",
  "not (not a or not b) and (b or c) and true",
  "(a or not a) and ((b and c) or (b and c and a))",
];

const copy = {
  en: {
    label: "Your expression", reduce: "Reduce it", step: "One step", another: "Another example",
    tree: (e) => `Expression tree for ${e}`,
    rules: {
      double: "Two nots cancel out", constNot: "Flip a constant", flatten: "Merge nested groups", constant: "Drop what can't change the answer",
      contradiction: "Something and its opposite always settle it", duplicate: "Remove a repeat", absorb: "Already covered by a simpler part",
      morgan: "Push the not inwards", factor: "Pull out what they share",
    },
    idle: "Every step replaces part of the tree with something smaller.",
    done: (a, b) => (a === b ? "This one is already as small as these rules can make it." : `From ${a} parts to ${b}.`),
    proof: (p) => `Same answer on ${p.same} of ${p.rows} possible inputs.`,
    error: "Can't read that. Use single letters with and, or, not and brackets, for example: a and (b or not a). Up to six letters.",
  },
  am: {
    label: "የእርስዎ አገላለጽ", reduce: "አሳጥረው", step: "አንድ እርምጃ", another: "ሌላ ምሳሌ",
    tree: (e) => `የ${e} የአገላለጽ ዛፍ`,
    rules: {
      double: "ሁለት not ይሰራረዛሉ", constNot: "ቋሚውን ገልብጥ", flatten: "የተደራረቡትን አዋህድ", constant: "መልሱን የማይቀይረውን አስወግድ",
      contradiction: "አንድ ነገር እና ተቃራኒው ሁልጊዜ መልሱን ይወስናሉ", duplicate: "የተደገመውን አስወግድ", absorb: "በቀላሉ ክፍል ተሸፍኗል",
      morgan: "not ን ወደ ውስጥ አስገባ", factor: "የጋራውን አውጣ",
    },
    idle: "እያንዳንዱ እርምጃ የዛፉን ክፍል ባነሰ ይተካል።",
    done: (a, b) => (a === b ? "ይህ በእነዚህ ደንቦች ከዚህ በላይ ሊያጥር አይችልም።" : `ከ${a} ክፍሎች ወደ ${b}።`),
    proof: (p) => `ከ${p.rows} ሊሆኑ ከሚችሉ ግብዓቶች በ${p.same} ላይ ተመሳሳይ መልስ።`,
    error: "ማንበብ አልተቻለም። ነጠላ የእንግሊዝኛ ፊደላትን ከ and, or, not እና ቅንፍ ጋር ይጠቀሙ፣ ለምሳሌ፦ a and (b or not a)። እስከ ስድስት ፊደላት።",
  },
};

export default function Reducer() {
  const c = useCopy(copy);
  const [text, setText] = useState(SAMPLES[0]);
  const [sample, setSample] = useState(0);
  const [origin, setOrigin] = useState(() => parse(SAMPLES[0]));
  const [tree, setTree] = useState(origin);
  const [error, setError] = useState(false);
  const [last, setLast] = useState(null);
  const [auto, setAuto] = useState(false);
  const timer = useRef(0);

  const load = (value) => {
    setText(value);
    setAuto(false);
    setLast(null);
    try {
      const next = parse(value);
      setOrigin(next);
      setTree(next);
      setError(false);
    } catch {
      setError(true);
    }
  };

  const step = () => {
    const next = reduceOnce(tree);
    if (!next) {
      setLast("done");
      setAuto(false);
      return;
    }
    setTree(next.tree);
    setLast(next.rule);
  };
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    if (!auto) return;
    timer.current = setTimeout(() => stepRef.current(), 950);
    return () => clearTimeout(timer.current);
  }, [auto, tree]);

  const { nodes, links, cols, rows } = useMemo(() => layout(tree), [tree]);
  const proof = useMemo(() => sameEverywhere(origin, tree), [origin, tree]);
  const finished = last === "done";
  const at = (n) => ({ left: `${((n.x + 0.5) / cols) * 100}%`, top: `${((n.y + 0.5) / rows) * 100}%` });

  return (
    <div className={s.reducer}>
      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          if (error) return;
          setAuto(true);
          step();
        }}
      >
        <label>
          {c.label}
          <input value={text} lang="en" spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-invalid={error} aria-describedby="reducer-error" onChange={(e) => load(e.target.value)} />
        </label>
        <p id="reducer-error" className={s.error} role="alert">
          {error ? c.error : ""}
        </p>
        <div className={s.actions}>
          <Button type="submit" disabled={error || auto}>
            {c.reduce}
          </Button>
          <Button quiet disabled={error || auto || finished} onClick={step}>
            {c.step}
          </Button>
          <Button
            quiet
            onClick={() => {
              const n = (sample + 1) % SAMPLES.length;
              setSample(n);
              load(SAMPLES[n]);
            }}
          >
            {c.another}
          </Button>
        </div>
      </form>

      <div className={s.tree} role="img" aria-label={c.tree(print(tree))} style={{ "--rows": Math.max(rows, 2) }}>
        <svg viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" aria-hidden="true">
          {links.map((l) => (
            <line key={l.id} x1={l.from.x + 0.5} y1={l.from.y + 0.5} x2={l.to.x + 0.5} y2={l.to.y + 0.5} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {nodes.map((n) => (
          <span key={n.id} className={s.node} data-leaf={n.leaf} style={at(n)}>
            {n.label}
          </span>
        ))}
      </div>

      <div className={s.result} aria-live="polite">
        <p className={s.now} lang="en">
          {print(tree)}
        </p>
        <p>{finished ? c.done(size(origin), size(tree)) : last ? `${c.rules[last]}.` : c.idle}</p>
        <p>{c.proof(proof)}</p>
      </div>
    </div>
  );
}
