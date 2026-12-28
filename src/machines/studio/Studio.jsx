import { useEffect, useRef, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import Button, { Choice } from "../../ui/Button.jsx";
import { FORMATS, render } from "./render.js";
import s from "./Studio.module.css";

const copy = {
  en: {
    title: "Your words", start: "Type something here", by: "Made on Zior's site", format: "Format",
    share: "Share image", thumb: "Thumbnail", certificate: "Certificate",
    again: "New artwork", save: "Download PNG", preview: "Preview of the generated image",
    size: (f, ms) => `${f.w} × ${f.h} pixels, drawn in ${ms < 1 ? "under 1" : Math.round(ms)} ms on your device.`,
    labels: { untitled: "Untitled", presented: "This certificate is presented to" },
  },
  am: {
    title: "የእርስዎ ጽሑፍ", start: "እዚህ ይጻፉ", by: "በዚኦር ድረ-ገጽ ላይ የተሠራ", format: "ቅርጽ",
    share: "የማጋሪያ ምስል", thumb: "ትንሽ ምስል", certificate: "የምስክር ወረቀት",
    again: "አዲስ ሥዕል", save: "PNG አውርድ", preview: "የተፈጠረው ምስል ቅድመ እይታ",
    size: (f, ms) => `${f.w} × ${f.h} ፒክሰል፣ በእርስዎ መሣሪያ ላይ በ${ms < 1 ? "1 ሚሊሰከንድ ባነሰ" : `${Math.round(ms)} ሚሊሰከንድ`} ተሳለ።`,
    labels: { untitled: "ርዕስ የለውም", presented: "ይህ የምስክር ወረቀት የተሰጠው ለ" },
  },
};

export default function Studio() {
  const c = useCopy(copy);
  const canvas = useRef(null);
  const [title, setTitle] = useState(null);
  const [format, setFormat] = useState("share");
  const [seed, setSeed] = useState(5);
  const [ms, setMs] = useState(0);
  const words = title ?? c.start;

  useEffect(() => {
    let stale = false;
    const draw = () => {
      if (stale) return;
      const t = performance.now();
      render(canvas.current, { format, title: words, by: c.by, seed, labels: c.labels });
      setMs(performance.now() - t);
    };
    draw();
    // Redraw once the display faces for these exact letters are in.
    Promise.all([
      document.fonts.load('800 40px "Anybody Variable"', words),
      // Large file: only fetch it when there is Ethiopic to draw.
      /[\u1200-\u137f]/.test(words + c.by) && document.fonts.load('800 40px "Noto Sans Ethiopic Variable"', words + c.by),
      document.fonts.load('600 40px "Hanken Grotesk Variable"', c.by),
    ]).then(draw, () => {});
    return () => {
      stale = true;
    };
  }, [words, format, seed, c]);

  const save = () =>
    canvas.current.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${format}-${seed}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });

  return (
    <div className={s.studio}>
      <div className={s.frame}>
        <canvas ref={canvas} role="img" aria-label={`${c.preview}: ${words}`} />
      </div>
      <div className={s.desk}>
        <label className={s.words}>
          {c.title}
          <input value={words} maxLength={60} onChange={(e) => setTitle(e.target.value)} onFocus={(e) => title === null && e.target.select()} />
        </label>
        <Choice label={c.format} value={format} onChange={setFormat} options={Object.keys(FORMATS).map((k) => ({ value: k, label: c[k] }))} />
        <div className={s.actions}>
          <Button onClick={save}>{c.save}</Button>
          <Button quiet onClick={() => setSeed(seed + 1)}>
            {c.again}
          </Button>
        </div>
        <p>{c.size(FORMATS[format], ms)}</p>
      </div>
    </div>
  );
}
