import { mulberry } from "../name-net/net.js";

// Points from a hidden curve, split into the ones you can see and the ones the
// scorer keeps back. Then an ordinary least-squares polynomial.

export function dataset(seed) {
  const r = mulberry(seed * 977 + 5);
  const noise = () => (r() + r() + r() - 1.5) * 0.3;
  const [p, q, k] = [r() * 6.28, r() * 6.28, 2.1 + r() * 1.1];
  const truth = (x) => 0.55 * Math.sin(x * k + p) + 0.22 * Math.sin(x * k * 1.9 + q);
  const seen = Array.from({ length: 13 }, (_, i) => {
    const x = -0.96 + (i / 12) * 1.92 + (r() - 0.5) * 0.09;
    return [x, truth(x) + noise()];
  });
  const hidden = Array.from({ length: 36 }, () => {
    const x = -0.97 + r() * 1.94;
    return [x, truth(x) + noise()];
  });
  return { seen, hidden };
}

const basis = (x, degree) => {
  const t = [1, x];
  for (let i = 2; i <= degree; i++) t[i] = 2 * x * t[i - 1] - t[i - 2]; // Chebyshev, for conditioning
  return t.slice(0, degree + 1);
};

export function fit(points, degree) {
  const n = degree + 1;
  const m = Array.from({ length: n }, () => new Float64Array(n + 1));
  for (const [x, y] of points) {
    const b = basis(x, degree);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) m[i][j] += b[i] * b[j];
      m[i][n] += b[i] * y;
    }
  }
  for (let i = 0; i < n; i++) m[i][i] += 1e-9;
  for (let i = 0; i < n; i++) {
    let piv = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[piv][i])) piv = r;
    [m[i], m[piv]] = [m[piv], m[i]];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = m[r][i] / m[i][i];
      for (let k = i; k <= n; k++) m[r][k] -= f * m[i][k];
    }
  }
  const w = m.map((row, i) => row[n] / row[i]);
  return (x) => basis(x, degree).reduce((s, b, i) => s + b * w[i], 0);
}

export const error = (f, points) => Math.sqrt(points.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / points.length);
