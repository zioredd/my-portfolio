// The arithmetic behind the counter. Prices in cents.
export const GOODS = [
  { id: "shiro", price: 899, taxed: false, colour: "#dba03a", name: { en: "Mitin shiro", fr: "Shiro mitin", am: "ምጥን ሽሮ" } },
  { id: "berbere", price: 999, taxed: false, colour: "#a92c1b", name: { en: "Berbere", fr: "Berbéré", am: "በርበሬ" } },
  { id: "mitmita", price: 799, taxed: false, colour: "#ee5a24", name: { en: "Mitmita", fr: "Mitmita", am: "ሚጥሚጣ" } },
  { id: "tin", price: 600, taxed: true, colour: "#ffc60b", name: { en: "Gift tin", fr: "Boîte cadeau", am: "የስጦታ ጣሳ" } },
];

export const BUNDLE = { id: "trio", takes: ["shiro", "berbere", "mitmita"], price: 2499 };

// Each province charges its own mix. QST is charged at 9.975%.
export const PROVINCES = [
  { id: "ON", name: "Ontario", taxes: [["HST", 13]] },
  { id: "QC", name: "Québec", taxes: [["GST", 5], ["QST", 9.975]] },
  { id: "BC", name: "British Columbia", taxes: [["GST", 5], ["PST", 7]] },
  { id: "AB", name: "Alberta", taxes: [["GST", 5]] },
  { id: "SK", name: "Saskatchewan", taxes: [["GST", 5], ["PST", 6]] },
  { id: "MB", name: "Manitoba", taxes: [["GST", 5], ["RST", 7]] },
  { id: "NS", name: "Nova Scotia", taxes: [["HST", 14]] },
];

export const START_STOCK = { shiro: 4, berbere: 4, mitmita: 3, tin: 3 };

export const canTake = (stock, ids) => ids.every((id) => stock[id] > 0);

export const take = (stock, ids) => {
  const next = { ...stock };
  for (const id of ids) next[id] -= 1;
  return next;
};

export function bill(cart, province) {
  let subtotal = 0;
  let taxable = 0;
  for (const [id, n] of Object.entries(cart)) {
    if (id === BUNDLE.id) {
      subtotal += BUNDLE.price * n;
      continue;
    }
    const good = GOODS.find((g) => g.id === id);
    subtotal += good.price * n;
    if (good.taxed) taxable += good.price * n;
  }
  const taxes = province.taxes.map(([name, rate]) => ({ name, rate, amount: Math.round((taxable * rate) / 100) }));
  return { subtotal, taxable, taxes, total: subtotal + taxes.reduce((a, t) => a + t.amount, 0) };
}
