// Double-entry escrow. Money only ever moves between accounts, so whatever
// happens, the balances add up to what the buyer paid.

export const FEE = 0.1; // sample commission

export const START = { state: "listed", entries: [], refusal: null };

// action -> [states it is allowed in, next state, postings(price)]
const RULES = {
  buy: [["listed"], "paid", (p) => [["buyer", "held", p]]],
  ship: [["paid"], "shipped", () => []],
  deliver: [
    ["shipped"],
    "delivered",
    (p) => [
      ["held", "seller", p - Math.round(p * FEE)],
      ["held", "fee", Math.round(p * FEE)],
    ],
  ],
  withdraw: [["delivered"], "withdrawn", (p) => [["seller", "bank", p - Math.round(p * FEE)]]],
  refund: [["paid", "shipped"], "refunded", (p) => [["held", "buyer", p]]],
};

export function act(sale, action, price) {
  const [from, to, post] = RULES[action];
  if (!from.includes(sale.state)) return { ...sale, refusal: { action, state: sale.state } };
  return { state: to, entries: [...sale.entries, ...post(price).map(([a, b, n]) => ({ from: a, to: b, n, action }))], refusal: null };
}

export function balances(entries) {
  const sum = { buyer: 0, held: 0, seller: 0, fee: 0, bank: 0 };
  for (const { from, to, n } of entries) {
    sum[from] -= n;
    sum[to] += n;
  }
  return sum;
}
