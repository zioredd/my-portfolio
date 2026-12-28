import { useCallback, useEffect, useRef, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import { prefersStill } from "../../lib/motion.js";
import Button from "../../ui/Button.jsx";
import { PARAMS } from "./net.js";
import { createRenderer } from "./renderer.js";
import s from "./NameNet.module.css";

const copy = {
  en: {
    label: "The word Zior, drawn by a small neural network",
    live: (step) => `A neural network with ${PARAMS.toLocaleString("en")} weights is learning to draw my name on your device. Step ${step.toLocaleString("en")}.`,
    done: `Learned. You're looking at a neural network with ${PARAMS.toLocaleString("en")} weights, trained just now on your device. Draw on it and it will learn that too.`,
    toAm: "Teach it ዚኦር",
    toEn: "Teach it ZIOR",
    shake: "Shake its weights",
    clear: "Clear my drawing",
  },
  am: {
    label: "ዚኦር የሚለው ስም በትንሽ ኒውራል ኔትወርክ የተሳለ",
    live: (step) => `${PARAMS.toLocaleString("en")} ክብደቶች ያሉት ኒውራል ኔትወርክ ስሜን መሳል በእርስዎ መሣሪያ ላይ እየተማረ ነው። እርምጃ ${step.toLocaleString("en")}።`,
    done: `ተምሯል። የሚያዩት ${PARAMS.toLocaleString("en")} ክብደቶች ያሉት፣ አሁን በእርስዎ መሣሪያ ላይ የሠለጠነ ኒውራል ኔትወርክ ነው። በላዩ ላይ ይሳሉ፣ ያንንም ይማራል።`,
    toAm: "ዚኦርን አስተምረው",
    toEn: "ZIORን አስተምረው",
    shake: "ክብደቶቹን አናውጥ",
    clear: "ሥዕሌን አጥፋ",
  },
};

const FONTS = {
  en: { lines: (tall) => (tall ? ["ZI", "OR"] : ["ZIOR"]), face: '900 100px "Anybody Variable"', stretch: "expanded" },
  am: { lines: () => ["ዚኦር"], face: '900 100px "Ethiopic Name"', stretch: "normal" },
};

// Lettering as a black and white bitmap, sized to fill the frame.
function drawWord(ctx, w, h, script) {
  const { lines, face, stretch } = FONTS[script];
  const rows = lines(w / h < 1.15);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  ctx.font = face;
  if ("fontStretch" in ctx) ctx.fontStretch = stretch;
  ctx.textBaseline = "alphabetic";
  const box = rows.map((r) => ctx.measureText(r));
  const wide = Math.max(...box.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight));
  const tall = Math.max(...box.map((m) => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  const rowH = (h * 0.7) / rows.length;
  const sy = (rowH * (rows.length > 1 ? 0.86 : 1)) / tall;
  const sx = (w * 0.87) / wide;
  // Let the letters stretch a little to fill the frame, but not grotesquely.
  const ky = Math.min(sy, sx * 1.5);
  const kx = Math.min(sx, ky * 1.5);
  rows.forEach((r, i) => {
    const m = box[i];
    ctx.save();
    ctx.translate(w / 2, h * 0.485 + (i - (rows.length - 1) / 2) * Math.min(rowH, tall * ky * 1.17));
    ctx.scale(kx, ky);
    ctx.fillText(
      r,
      -(m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2,
      (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
    ctx.restore();
  });
}

export default function NameNet() {
  const c = useCopy(copy);
  const box = useRef(null);
  const canvas = useRef(null);
  const sketch = useRef(null);
  const machine = useRef(null);
  const [script, setScript] = useState("en");
  const scriptRef = useRef(script);
  scriptRef.current = script;
  const [status, setStatus] = useState({ step: 0, settled: false });
  const [drawn, setDrawn] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current;
    const renderer = createRenderer(canvas.current);
    if (!renderer) {
      setFailed(true);
      return;
    }
    const still = prefersStill();
    const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
    const mask = document.createElement("canvas");
    const mctx = mask.getContext("2d", { willReadFrequently: true });
    const strokes = []; // [[x, y], ...] in 0..1, so they survive a resize
    const pointer = { x: 0.5, y: 0.5, pull: 0, want: 0 };
    let aspect = 1;
    let fresh = false;
    let ready = false;
    let raf = 0;
    let visible = true;
    let alive = true;

    const frame = () => {
      raf = 0;
      if (fresh) {
        renderer.evaluate(aspect);
        fresh = false;
      }
      pointer.pull += (pointer.want - pointer.pull) * 0.12;
      renderer.paint(aspect, pointer);
      if (Math.abs(pointer.want - pointer.pull) > 0.004) queue();
    };
    const queue = () => {
      if (!raf && visible && ready) raf = requestAnimationFrame(frame);
    };

    worker.onmessage = ({ data }) => {
      // With reduced motion, only the finished drawing is shown.
      if (still && !data.settled) return;
      ready = true;
      renderer.setWeights(data.weights, data.freq);
      fresh = true;
      queue();
      setStatus({ step: data.step, settled: data.settled });
    };

    const teach = () => {
      const { width: w, height: h } = mask;
      drawWord(mctx, w, h, scriptRef.current);
      mctx.strokeStyle = "#fff";
      mctx.lineCap = mctx.lineJoin = "round";
      mctx.lineWidth = Math.min(w, h) * 0.085;
      for (const line of strokes) {
        mctx.beginPath();
        line.forEach(([x, y], i) => mctx[i ? "lineTo" : "moveTo"](x * w, y * h));
        if (line.length === 1) mctx.lineTo(line[0][0] * w + 0.1, line[0][1] * h);
        mctx.stroke();
      }
      const px = mctx.getImageData(0, 0, w, h).data;
      const bits = new Uint8Array(w * h);
      for (let i = 0; i < bits.length; i++) bits[i] = px[i * 4];
      worker.postMessage({ type: "target", mask: bits, w, h }, [bits.buffer]);
    };

    const layout = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(1.75, devicePixelRatio || 1);
      const next = w / h;
      renderer.resize(Math.round(w * dpr), Math.round(h * dpr));
      sketch.current.width = w;
      sketch.current.height = h;
      const reshaped = Math.abs(next - aspect) / next > 0.01;
      aspect = next;
      fresh = true;
      if (reshaped) {
        const k = Math.sqrt(26000 / (w * h));
        mask.width = Math.round(w * k);
        mask.height = Math.round(h * k);
        teach();
      }
      queue();
    };

    let ro;
    const faces = [FONTS.en, FONTS.am].map((f) => document.fonts.load(f.face, f.lines(false)[0]));
    Promise.race([Promise.all(faces), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => {
      if (!alive) return;
      ro = new ResizeObserver(layout);
      ro.observe(el);
    });

    const watch = () => {
      const paused = !visible || document.hidden;
      worker.postMessage({ type: "pause", paused });
      if (!paused) queue();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      watch();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", watch);

    // Drawing: a stroke shows at once in the sketch layer, then fades as the
    // network picks it up.
    const sctx = sketch.current.getContext("2d");
    let line = null;
    let lastLesson = 0;
    const where = (e) => {
      const r = el.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    };
    const ink = (from, to) => {
      const { width: w, height: h } = sketch.current;
      sctx.strokeStyle = "#0b2b26";
      sctx.lineCap = "round";
      sctx.lineWidth = Math.min(w, h) * 0.085;
      sctx.beginPath();
      sctx.moveTo(from[0] * w, from[1] * h);
      sctx.lineTo(to[0] * w + 0.1, to[1] * h);
      sctx.stroke();
    };
    const down = (e) => {
      if (e.button) return;
      line = [where(e)];
      strokes.push(line);
      if (strokes.length > 24) strokes.shift();
      sctx.clearRect(0, 0, sketch.current.width, sketch.current.height);
      sketch.current.getAnimations().forEach((a) => a.cancel());
      sketch.current.style.opacity = 1;
      ink(line[0], line[0]);
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      const p = where(e);
      if (e.pointerType === "mouse" && !still) {
        [pointer.x, pointer.y] = p;
        pointer.want = line ? 0 : 1;
        queue();
      }
      if (!line) return;
      ink(line[line.length - 1], p);
      line.push(p);
      if (performance.now() - lastLesson > 350) {
        lastLesson = performance.now();
        teach();
      }
    };
    const up = () => {
      if (!line) return;
      line = null;
      teach();
      setDrawn(true);
      sketch.current.style.opacity = 0;
      sketch.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1600, easing: "ease-in" });
    };
    // The browser took the gesture for scrolling: forget the stroke.
    const cancel = () => {
      if (!line) return;
      strokes.pop();
      line = null;
      sketch.current.style.opacity = 0;
      teach();
    };
    const leave = () => {
      pointer.want = 0;
      queue();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);
    el.addEventListener("pointerleave", leave);

    machine.current = {
      teach,
      shake: () => worker.postMessage({ type: "shake" }),
      clear: () => {
        strokes.length = 0;
        teach();
      },
    };

    return () => {
      alive = false;
      worker.terminate();
      ro?.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      raf = 1; // block further queues
      document.removeEventListener("visibilitychange", watch);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
      el.removeEventListener("pointerleave", leave);
      machine.current = null;
    };
  }, []);

  const swap = useCallback(() => {
    const next = scriptRef.current === "en" ? "am" : "en";
    scriptRef.current = next;
    setScript(next);
    machine.current?.teach();
  }, []);

  return (
    <div className={s.machine}>
      <div className={s.stage} ref={box} role="img" aria-label={c.label}>
        {failed ? <span className={s.fallback}>ZIOR</span> : null}
        <canvas ref={canvas} hidden={failed} />
        <canvas ref={sketch} className={s.sketch} hidden={failed} />
      </div>
      {failed ? null : (
        <div className={s.panel}>
          <p className={s.status}>{status.settled ? c.done : c.live(status.step)}</p>
          <div className={s.controls}>
            <Button quiet onClick={swap}>
              {script === "en" ? c.toAm : c.toEn}
            </Button>
            <Button quiet onClick={() => machine.current?.shake()}>
              {c.shake}
            </Button>
            {drawn ? (
              <Button
                quiet
                onClick={() => {
                  machine.current?.clear();
                  setDrawn(false);
                }}
              >
                {c.clear}
              </Button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
