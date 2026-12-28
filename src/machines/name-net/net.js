// A small coordinate network: (x, y) -> signed distance to the lettering.
// Random Fourier features -> tanh -> tanh -> linear, trained with Adam.
// No library: the whole thing is typed arrays, so it runs inside a worker.

export const FEATURES = 32; // sin + cos pairs, so the input width is twice this
export const HIDDEN = 40;
export const INPUT = FEATURES * 2;
export const PARAMS = INPUT * HIDDEN + HIDDEN + HIDDEN * HIDDEN + HIDDEN + HIDDEN + 1;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gaussian = (rand) =>
  Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand());

export class Net {
  constructor(seed = 7, sigma = 2.6) {
    this.rand = mulberry(seed);
    this.freq = new Float32Array(FEATURES * 2);
    for (let i = 0; i < this.freq.length; i++) this.freq[i] = gaussian(this.rand) * sigma;

    this.p = new Float32Array(PARAMS);
    this.g = new Float32Array(PARAMS);
    this.m = new Float32Array(PARAMS);
    this.v = new Float32Array(PARAMS);
    this.t = 0;

    this.o1 = 0; // layer 1 weights, then biases
    this.b1 = INPUT * HIDDEN;
    this.o2 = this.b1 + HIDDEN;
    this.b2 = this.o2 + HIDDEN * HIDDEN;
    this.o3 = this.b2 + HIDDEN;
    this.b3 = this.o3 + HIDDEN;

    this.x = new Float32Array(INPUT);
    this.h1 = new Float32Array(HIDDEN);
    this.h2 = new Float32Array(HIDDEN);
    this.d1 = new Float32Array(HIDDEN);
    this.d2 = new Float32Array(HIDDEN);
    this.init();
  }

  init() {
    const { p, rand } = this;
    const s1 = Math.sqrt(1 / INPUT);
    const s2 = Math.sqrt(1 / HIDDEN);
    for (let i = 0; i < p.length; i++) {
      p[i] = gaussian(rand) * (i < this.o2 ? s1 : s2);
    }
    this.resetMomentum();
  }

  resetMomentum() {
    this.m.fill(0);
    this.v.fill(0);
    this.t = 0;
  }

  // Knock every weight off course. Training has to find its way back.
  shake(amount) {
    for (let i = 0; i < this.p.length; i++) this.p[i] += gaussian(this.rand) * amount;
    this.resetMomentum();
  }

  forward(px, py) {
    const { p, freq, x, h1, h2 } = this;
    for (let i = 0; i < FEATURES; i++) {
      const a = freq[i * 2] * px + freq[i * 2 + 1] * py;
      x[i] = Math.sin(a);
      x[i + FEATURES] = Math.cos(a);
    }
    for (let j = 0; j < HIDDEN; j++) {
      let s = p[this.b1 + j];
      const row = this.o1 + j * INPUT;
      for (let i = 0; i < INPUT; i++) s += p[row + i] * x[i];
      h1[j] = Math.tanh(s);
    }
    let out = p[this.b3];
    for (let j = 0; j < HIDDEN; j++) {
      let s = p[this.b2 + j];
      const row = this.o2 + j * HIDDEN;
      for (let i = 0; i < HIDDEN; i++) s += p[row + i] * h1[i];
      h2[j] = Math.tanh(s);
      out += p[this.o3 + j] * h2[j];
    }
    return out;
  }

  // One Adam step on `batch` points drawn from `sample(rand) -> [x, y, target]`.
  step(sample, batch, lr) {
    const { p, g, m, v, x, h1, h2, d1, d2 } = this;
    g.fill(0);
    let loss = 0;
    const point = [0, 0, 0];
    for (let n = 0; n < batch; n++) {
      sample(this.rand, point);
      const e = this.forward(point[0], point[1]) - point[2];
      loss += e * e;
      const k = (2 * e) / batch;
      g[this.b3] += k;
      d1.fill(0);
      for (let j = 0; j < HIDDEN; j++) {
        g[this.o3 + j] += k * h2[j];
        const d = (d2[j] = k * p[this.o3 + j] * (1 - h2[j] * h2[j]));
        g[this.b2 + j] += d;
        const row = this.o2 + j * HIDDEN;
        for (let i = 0; i < HIDDEN; i++) {
          g[row + i] += d * h1[i];
          d1[i] += d * p[row + i];
        }
      }
      for (let j = 0; j < HIDDEN; j++) {
        const d = d1[j] * (1 - h1[j] * h1[j]);
        g[this.b1 + j] += d;
        const row = this.o1 + j * INPUT;
        for (let i = 0; i < INPUT; i++) g[row + i] += d * x[i];
      }
    }
    this.t++;
    const c1 = 1 - Math.pow(0.9, this.t);
    const c2 = 1 - Math.pow(0.99, this.t);
    for (let i = 0; i < p.length; i++) {
      m[i] = 0.9 * m[i] + 0.1 * g[i];
      v[i] = 0.99 * v[i] + 0.01 * g[i] * g[i];
      p[i] -= (lr * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + 1e-8);
    }
    return loss / batch;
  }
}
