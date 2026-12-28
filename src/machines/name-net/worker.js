import { Net } from "./net.js";

// Trains off the main thread. Receives lettering as a bitmap, turns it into a
// signed distance field, then keeps posting the network's weights as it learns.

const BATCH = 384;
const STEPS = 1500; // per lesson; the learning rate decays over this many
const CAP = 0.3; // distances beyond this are all "far away"

const net = new Net(11, 3);
let field = null;
let lesson = 0;
let running = false;
let paused = false;
let loss = 0;

// Exact squared distance transform (Felzenszwalb & Huttenlocher), one axis.
function edt1d(f, n, d, v, z) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const r = v[k];
      s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  for (let q = 0, j = 0; q < n; q++) {
    while (z[j + 1] < q) j++;
    d[q] = (q - v[j]) * (q - v[j]) + f[v[j]];
  }
}

function edt(inside, w, h) {
  const FAR = 1e9;
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const out = new Float64Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = inside(i) ? 0 : FAR;
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = out[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) out[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = out[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) out[y * w + x] = Math.sqrt(d[x]);
  }
  return out;
}

function setTarget({ mask, w, h }) {
  const toInk = edt((i) => mask[i] > 127, w, h);
  const toAir = edt((i) => mask[i] <= 127, w, h);
  const sdf = new Float32Array(w * h);
  const scale = h / 2;
  for (let i = 0; i < sdf.length; i++) {
    sdf[i] = Math.max(-1, Math.min(1, (toAir[i] - toInk[i]) / scale / CAP));
  }
  field = { sdf, w, h, aspect: w / h };
}

const sample = (rand, p) => {
  const { sdf, w, h, aspect } = field;
  const i = (rand() * w) | 0;
  const j = (rand() * h) | 0;
  p[0] = (((i + 0.5) / w) * 2 - 1) * aspect;
  p[1] = ((j + 0.5) / h) * 2 - 1;
  p[2] = sdf[j * w + i];
};

function report(settled) {
  const weights = net.p.slice();
  postMessage({ weights, freq: net.freq, step: lesson, loss, settled }, [weights.buffer]);
}

function loop() {
  if (paused || !field || lesson >= STEPS) {
    running = false;
    return;
  }
  const until = performance.now() + 45;
  while (performance.now() < until && lesson < STEPS) {
    const lr = 0.01 * (lesson < 250 ? 1 : Math.max(0.08, 1 - (lesson - 250) / (STEPS - 250)));
    const l = net.step(sample, BATCH, lr);
    loss = lesson ? loss * 0.93 + l * 0.07 : l;
    lesson++;
  }
  report(lesson >= STEPS);
  setTimeout(loop, 0);
}

function start() {
  if (!running) {
    running = true;
    loop();
  }
}

onmessage = ({ data }) => {
  if (data.type === "target") {
    setTarget(data);
    lesson = 0;
    // Carry on from what it already knows, but let it move again.
    net.resetMomentum();
  } else if (data.type === "shake") {
    net.shake(0.45);
    lesson = 0;
    report(false);
  } else if (data.type === "pause") {
    paused = data.paused;
  }
  start();
};
