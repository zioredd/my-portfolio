import { mulberry } from "../name-net/net.js";

export const FORMATS = {
  share: { w: 1200, h: 630 },
  thumb: { w: 1280, h: 720 },
  certificate: { w: 1600, h: 1130 },
};

export const INKS = [
  ["#1a3bff", "#ff5a36", "#ffc60b", "#f1f4ec"],
  ["#0b2b26", "#ffc60b", "#f6a9c8", "#ff5a36"],
  ["#7a0f3c", "#ff8ab5", "#ffd75e", "#fff4df"],
  ["#dff26b", "#0f6b4f", "#0b2b26", "#0b2b26"],
];

// Shrinks the type until the words fit the given box, breaking lines on spaces.
function fit(ctx, words, maxW, maxH, start, face) {
  for (let size = start; size > 18; size *= 0.94) {
    ctx.font = face(size);
    const lines = [];
    let line = "";
    for (const word of words.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxW && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
    const tooWide = lines.some((l) => ctx.measureText(l).width > maxW);
    if (!tooWide && lines.length * size * 1.02 <= maxH) return { size, lines };
  }
  return { size: 18, lines: [words] };
}

export function render(canvas, { format, title, by, seed, labels }) {
  const { w, h } = FORMATS[format];
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const rand = mulberry(seed * 7919 + 13);
  const [bg, a, b, text] = INKS[seed % INKS.length];
  const certificate = format === "certificate";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // A blob with rings around it: radius is a sum of a few sines of the angle.
  const cx = w * (certificate ? 0.5 : 0.72 + rand() * 0.2);
  const cy = h * (certificate ? 1.02 : 0.2 + rand() * 0.6);
  const waves = Array.from({ length: 4 }, (_, i) => [i + 2, rand() * 6.28, (rand() * 0.16) / (i * 0.5 + 1)]);
  const blob = (r) => {
    ctx.beginPath();
    for (let t = 0; t <= 6.2832; t += 0.03) {
      const k = r * (1 + waves.reduce((sum, [n, ph, amp]) => sum + Math.sin(t * n + ph) * amp, 0));
      ctx.lineTo(cx + Math.cos(t) * k, cy + Math.sin(t) * k);
    }
    ctx.closePath();
    ctx.fill();
  };
  const base = h * (certificate ? 0.5 : 0.66);
  [a, b, bg, a, b].forEach((fill, i) => {
    ctx.fillStyle = fill;
    blob(base * (1 - i * 0.19));
  });

  if ("fontStretch" in ctx) ctx.fontStretch = "expanded";
  const face = (size) => `800 ${size}px "Anybody Variable", "Noto Sans Ethiopic Variable", sans-serif`;
  const small = (size) => `600 ${size}px "Hanken Grotesk Variable", "Noto Sans Ethiopic Variable", sans-serif`;
  const pad = h * 0.085;
  const words = title.trim() || labels.untitled;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = text;

  if (certificate) {
    ctx.textAlign = "center";
    ctx.font = small(38);
    ctx.fillText(labels.presented, w / 2, h * 0.15);
    const { size, lines } = fit(ctx, words, w * 0.82, h * 0.34, 190, face);
    lines.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.21 + size * (i + 0.9)));
    ctx.font = small(38);
    ctx.fillText(by, w / 2, h * 0.24 + size * (lines.length + 0.45));
  } else {
    ctx.textAlign = "left";
    const { size, lines } = fit(ctx, words, w * 0.7, h * 0.68, h * 0.27, face);
    // Knock the title out of the artwork so it stays readable over the rings.
    ctx.lineJoin = "round";
    ctx.strokeStyle = bg;
    ctx.lineWidth = size * 0.26;
    lines.forEach((l, i) => ctx.strokeText(l, pad, pad + size * (i + 0.82)));
    lines.forEach((l, i) => ctx.fillText(l, pad, pad + size * (i + 0.82)));
    ctx.font = small(h * 0.052);
    ctx.lineWidth = h * 0.03;
    ctx.strokeText(by, pad, h - pad);
    ctx.fillText(by, pad, h - pad);
  }
}
