import test from "node:test";
import assert from "node:assert/strict";
import { bill, canTake, take, PROVINCES, BUNDLE, START_STOCK } from "./jar/shop.js";
import { createSystem } from "./verify/engine.js";
import { START, act, balances } from "./escrow/ledger.js";
import { createCity, nearest } from "./dispatch/city.js";
import { evaluate, parse, print, reduceOnce, sameEverywhere, size, variables } from "./reducer/logic.js";
import { dataset, error, fit } from "./benchmark/fit.js";
import { Net, mulberry } from "./name-net/net.js";

const at = (id) => PROVINCES.find((p) => p.id === id);

test("shop: groceries are untaxed, the tin is taxed by province", () => {
  assert.equal(bill({ shiro: 2, trio: 1 }, at("QC")).total, 899 * 2 + 2499);
  const qc = bill({ berbere: 1, tin: 1 }, at("QC"));
  assert.deepEqual(qc.taxes.map((t) => t.amount), [30, 60]);
  assert.equal(qc.total, 999 + 600 + 90);
  assert.equal(bill({ tin: 1 }, at("ON")).total, 678);
});

test("shop: a bundle sells out with its scarcest part", () => {
  let stock = START_STOCK;
  let sold = 0;
  while (canTake(stock, BUNDLE.takes)) {
    stock = take(stock, BUNDLE.takes);
    sold += 1;
  }
  assert.equal(sold, 3);
  assert.equal(stock.shiro, 1);
});

test("verify: races, reuse and release", async () => {
  const race = async (guard) => {
    const sys = createSystem(() => {});
    return (await Promise.all([sys.check("a", "R", "good", guard), sys.check("b", "R", "good", guard)])).sort();
  };
  const results = await Promise.all([...Array.from({ length: 25 }, () => race(true)), race(false)]);
  for (const r of results.slice(0, 25)) assert.deepEqual(r, ["paid", "used"]);
  assert.deepEqual(results[25], ["paid", "paid"]);

  const sys = createSystem(() => {});
  assert.equal(await sys.check("a", "X", "down", true), "timeout");
  assert.equal(await sys.check("a", "X", "good", true), "paid");
  assert.equal(await sys.check("a", "X", "good", true), "used");
});

test("escrow: every sequence of actions conserves money and never pays early", () => {
  const acts = ["buy", "ship", "deliver", "withdraw", "refund"];
  const walk = (sale, depth) => {
    const b = balances(sale.entries);
    assert.equal(b.buyer + b.held + b.seller + b.fee + b.bank, 0);
    for (const k of ["held", "seller", "fee", "bank"]) assert.ok(b[k] >= 0, k);
    if (!["delivered", "withdrawn"].includes(sale.state)) assert.equal(b.seller + b.bank, 0);
    if (depth) for (const a of acts) walk(act(sale, a, 24000), depth - 1);
  };
  walk(START, 6);
  const end = ["buy", "ship", "deliver", "withdraw"].reduce((s, a) => act(s, a, 160), START);
  assert.deepEqual(balances(end.entries), { buyer: -160, held: 0, seller: 0, fee: 16, bank: 144 });
});

test("dispatch: ring search agrees with checking everybody", () => {
  const rand = mulberry(5);
  for (let i = 0; i < 400; i++) {
    const city = createCity(300 + rand() * 1100, 300 + rand() * 500, [1, 8, 60, 900][i % 4], rand);
    const x = rand() * city.w;
    const y = rand() * city.h;
    const hit = nearest(city, x, y);
    const brute = Math.min(...city.cars.filter((c) => c.free).map((c) => Math.hypot(c.x - x, c.y - y)));
    if (brute === Infinity) assert.equal(hit.car, null);
    else assert.ok(Math.abs(hit.distance - brute) < 1e-9);
  }
});

test("reducer: always terminates, never grows, never changes the answer", () => {
  const rand = mulberry(9);
  const build = (d) => {
    const r = rand();
    if (!d || r < 0.2) return ["a", "b", "c", "d", "true", "false"][(rand() * 6) | 0];
    if (r < 0.4) return `not (${build(d - 1)})`;
    return `(${build(d - 1)}) ${rand() < 0.5 ? "and" : "or"} (${build(d - 1)})`;
  };
  let n = 0;
  while (n < 3000) {
    let tree;
    try {
      tree = parse(build(3));
    } catch {
      continue;
    }
    n++;
    const origin = tree;
    let steps = 0;
    for (let next; (next = reduceOnce(tree)); tree = next.tree) {
      assert.ok(++steps < 60, `loops on ${print(origin)}`);
      const p = sameEverywhere(origin, next.tree);
      assert.equal(p.same, p.rows, `${next.rule}: ${print(origin)} -> ${print(next.tree)}`);
    }
    assert.ok(size(tree) <= size(origin) + 1, `${print(origin)} -> ${print(tree)}`);
    const ids = [];
    const collect = (k) => (ids.push(k.id), k.kids.forEach(collect));
    collect(tree);
    assert.equal(new Set(ids).size, ids.length, "ids stay unique");
  }
});

test("reducer: the samples and the parser", () => {
  const full = (s) => {
    let t = parse(s);
    for (let n; (n = reduceOnce(t)); ) t = n.tree;
    return print(t);
  };
  assert.equal(full("(a and b) or (a and not b) or (a and false)"), "a");
  assert.equal(full("not (not a or not b) and (b or c) and true"), "a and b");
  assert.equal(full("(a or not a) and ((b and c) or (b and c and a))"), "b and c");
  for (const bad of ["", "a and", "(a", "a b", "foo", "a ) b", "a and (b or c or"]) assert.throws(() => parse(bad), bad);
  assert.equal(evaluate(parse("a | b & !c"), { a: false, b: true, c: false }), true);
  assert.deepEqual(variables(parse("b or a")), ["a", "b"]);
});

test("benchmark: more bend always fits what you see, not what you don't", () => {
  let overfits = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const d = dataset(seed);
    const s = Array.from({ length: 12 }, (_, i) => {
      const f = fit(d.seen, i + 1);
      return [error(f, d.seen), error(f, d.hidden)];
    });
    for (let i = 1; i < 12; i++) assert.ok(s[i][0] <= s[i - 1][0] + 1e-6);
    const best = Math.min(...s.map((x) => x[1]));
    if (s[11][1] > best * 1.5) overfits++;
  }
  assert.ok(overfits >= 27, `only ${overfits}/30 problems punish overfitting`);
});

test("name net: training reduces error", () => {
  const net = new Net(3, 3);
  const target = (rand, p) => {
    p[0] = rand() * 2 - 1;
    p[1] = rand() * 2 - 1;
    p[2] = Math.hypot(p[0], p[1]) < 0.5 ? 1 : -1;
  };
  const first = net.step(target, 256, 0.01);
  let last = 0;
  for (let i = 0; i < 80; i++) last = net.step(target, 256, 0.01);
  assert.ok(last < first * 0.4, `${first} -> ${last}`);
});
