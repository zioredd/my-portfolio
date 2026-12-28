// A town of drivers on a street grid, and a spatial index to find the nearest
// free one without looking at everybody.

export const CELL = 46;
const BLOCK = 23;

export function createCity(w, h, count, rand = Math.random) {
  const cols = Math.ceil(w / CELL);
  const rows = Math.ceil(h / CELL);
  const cars = [];
  const snap = (v) => Math.round(v / BLOCK) * BLOCK;
  for (let i = 0; i < count; i++) {
    const across = rand() < 0.5;
    cars.push({
      x: across ? rand() * w : snap(rand() * w),
      y: across ? snap(rand() * h) : rand() * h,
      dx: across ? (rand() < 0.5 ? -1 : 1) : 0,
      dy: across ? 0 : rand() < 0.5 ? -1 : 1,
      v: 14 + rand() * 26,
      free: rand() < 0.35,
      job: null,
    });
  }
  return { w, h, cols, rows, cars, cells: null };
}

export function move(city, dt) {
  const { w, h, cars } = city;
  for (const c of cars) {
    if (c.job) {
      // Streets only run two ways, so drive one leg and then the other.
      const { x, y } = c.job;
      const step = 230 * dt;
      if (Math.abs(x - c.x) > 0.5) c.x += Math.sign(x - c.x) * Math.min(step, Math.abs(x - c.x));
      else if (Math.abs(y - c.y) > 0.5) c.y += Math.sign(y - c.y) * Math.min(step, Math.abs(y - c.y));
      else c.job.arrived = true;
      continue;
    }
    c.x += c.dx * c.v * dt;
    c.y += c.dy * c.v * dt;
    if (c.x < 0 || c.x > w) c.dx = c.x < 0 ? 1 : -1;
    if (c.y < 0 || c.y > h) c.dy = c.y < 0 ? 1 : -1;
  }
}

function index(city) {
  const cells = Array.from({ length: city.cols * city.rows }, () => []);
  for (const c of city.cars) {
    if (!c.free) continue;
    const i = Math.min(city.cols - 1, Math.max(0, (c.x / CELL) | 0));
    const j = Math.min(city.rows - 1, Math.max(0, (c.y / CELL) | 0));
    cells[j * city.cols + i].push(c);
  }
  return cells;
}

// Walk outwards ring by ring. Once someone is found, keep going only while a
// closer driver could still be hiding in the next ring.
export function nearest(city, x, y) {
  const cells = index(city);
  const ci = Math.min(city.cols - 1, (x / CELL) | 0);
  const cj = Math.min(city.rows - 1, (y / CELL) | 0);
  const visited = [];
  let best = null;
  let bestD = Infinity;
  let looked = 0;
  const edge = Math.min(x - ci * CELL, (ci + 1) * CELL - x, y - cj * CELL, (cj + 1) * CELL - y);
  for (let r = 0; r <= Math.max(city.cols, city.rows); r++) {
    if (best && Math.sqrt(bestD) <= (r - 1) * CELL + edge) break;
    for (let j = cj - r; j <= cj + r; j++) {
      for (let i = ci - r; i <= ci + r; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;
        if (i < 0 || j < 0 || i >= city.cols || j >= city.rows) continue;
        visited.push({ i, j, r });
        for (const c of cells[j * city.cols + i]) {
          looked++;
          const d = (c.x - x) ** 2 + (c.y - y) ** 2;
          if (d < bestD) {
            bestD = d;
            best = c;
          }
        }
      }
    }
  }
  return { car: best, distance: Math.sqrt(bestD), looked, visited };
}
