import { useEffect, useRef, useState } from "react";
import { useCopy, useLang } from "../../lib/i18n.jsx";
import { useCanvas } from "../../lib/motion.js";
import Button, { Choice } from "../../ui/Button.jsx";
import { BUNDLE, GOODS, PROVINCES, START_STOCK, bill, canTake, take } from "./shop.js";
import s from "./SpiceJar.module.css";

const COLS = 96;
const ROWS = 124;
const PER_BAG = 1150;

const copy = {
  en: { ship: "Ship to", shopLang: "Shop language", reset: "Empty the jar", jar: "A jar filling with the spices you add", note: "Groceries carry no sales tax in Canada; the gift tin does. The trio draws one bag from each spice, so it sells out when any of them does. Prices and stock are samples." },
  am: { ship: "የሚላክበት", shopLang: "የሱቁ ቋንቋ", reset: "ማሰሮውን ባዶ አድርግ", jar: "በሚጨምሯቸው ቅመሞች የሚሞላ ማሰሮ", note: "በካናዳ የምግብ ሸቀጦች የሽያጭ ታክስ የላቸውም፤ የስጦታ ጣሳው ግን አለው። ጥቅሉ ከእያንዳንዱ ቅመም አንድ አንድ ስለሚወስድ አንዱ ካለቀ እሱም ያልቃል። ዋጋዎቹ እና ክምችቱ ናሙናዎች ናቸው።" },
};

const shop = {
  en: { trio: "Kitchen trio", left: (n) => `${n} left`, out: "Sold out", sub: "Subtotal", total: "Total", empty: "The jar is empty. Add a spice.", locale: "en-CA" },
  fr: { trio: "Trio de cuisine", left: (n) => `Reste ${n}`, out: "Épuisé", sub: "Sous-total", total: "Total", empty: "Le bocal est vide. Ajoutez une épice.", locale: "fr-CA" },
  am: { trio: "የኩሽና ጥቅል", left: (n) => `${n} ቀርቷል`, out: "አልቋል", sub: "ንዑስ ድምር", total: "ጠቅላላ", empty: "ማሰሮው ባዶ ነው። ቅመም ይጨምሩ።", locale: "en-CA" },
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// Falling-sand cellular automaton: each grain drops, or slides diagonally.
function useSand() {
  const sim = useRef(null);
  if (!sim.current) {
    const buf = document.createElement("canvas");
    buf.width = COLS;
    buf.height = ROWS;
    sim.current = { grid: new Uint8Array(COLS * ROWS), queue: [], buf, side: 1 };
  }
  const [ref, wake] = useCanvas((ctx, { w, h }) => {
    const { grid, queue, buf } = sim.current;
    let moved = false;
    for (let pass = 0; pass < 3; pass++) {
      if (queue.length) {
        moved = true;
        for (let n = 0; n < 14 && queue.length; n++) {
          const x = COLS / 2 + Math.round((Math.random() + Math.random() - 1) * 9);
          if (!grid[x]) grid[x] = queue.shift();
        }
      }
      sim.current.side *= -1;
      for (let y = ROWS - 2; y >= 0; y--) {
        for (let k = 0; k < COLS; k++) {
          const x = sim.current.side > 0 ? k : COLS - 1 - k;
          const i = y * COLS + x;
          const g = grid[i];
          if (!g) continue;
          const below = i + COLS;
          const side = Math.random() < 0.5 ? 1 : -1;
          let to = -1;
          if (!grid[below]) to = below;
          else if (x + side >= 0 && x + side < COLS && !grid[below + side]) to = below + side;
          else if (x - side >= 0 && x - side < COLS && !grid[below - side]) to = below - side;
          if (to >= 0) {
            grid[to] = g;
            grid[i] = 0;
            moved = true;
          }
        }
      }
    }
    const bctx = buf.getContext("2d");
    const img = bctx.createImageData(COLS, ROWS);
    for (let i = 0; i < grid.length; i++) {
      const g = grid[i];
      if (!g) continue;
      const shade = 1 - (g >> 3) * 0.055;
      const [r, gr, b] = PALETTE[(g & 7) - 1];
      img.data.set([r * shade, gr * shade, b * shade, 255], i * 4);
    }
    bctx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, w, h);
    return moved;
  });
  return {
    ref,
    pour(kind, share = 1) {
      for (let i = 0; i < PER_BAG * share; i++) sim.current.queue.push((kind + 1) | ((Math.random() * 5) << 3));
      wake();
    },
    clear() {
      sim.current.queue.length = 0;
      sim.current.grid.fill(0);
      wake();
    },
  };
}

// Two bags are already in, so the jar explains itself.
const OPENING = ["shiro", "berbere"];

const PALETTE = GOODS.map((g) => rgb(g.colour));

export default function SpiceJar() {
  const c = useCopy(copy);
  const { lang } = useLang();
  const [tongue, setTongue] = useState(lang);
  const w = shop[tongue];
  const [stock, setStock] = useState(() => take(START_STOCK, OPENING));
  const [cart, setCart] = useState({ shiro: 1, berbere: 1 });
  const [where, setWhere] = useState("QC");
  const sand = useSand();
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    OPENING.forEach((id) => sand.pour(GOODS.findIndex((g) => g.id === id)));
  });
  const province = PROVINCES.find((p) => p.id === where);
  const sums = bill(cart, province);
  const money = (cents) => new Intl.NumberFormat(w.locale, { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol" }).format(cents / 100);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  const add = (id, takes) => {
    if (!canTake(stock, takes)) return;
    setStock(take(stock, takes));
    setCart({ ...cart, [id]: (cart[id] || 0) + 1 });
    takes.forEach((t) => sand.pour(GOODS.findIndex((g) => g.id === t), t === "tin" ? 0.35 : 1));
  };

  return (
    <div className={s.shop}>
      <div className={s.jar}>
        <div className={s.lid} />
        <div className={s.glass}>
          <canvas ref={sand.ref} role="img" aria-label={c.jar} />
        </div>
      </div>

      <div className={s.counter} lang={tongue}>
        <Choice
          small
          label={c.shopLang}
          value={tongue}
          onChange={setTongue}
          options={[
            { value: "en", label: "English", lang: "en" },
            { value: "fr", label: "Français", lang: "fr" },
            { value: "am", label: "አማርኛ", lang: "am" },
          ]}
        />
        <ul className={s.goods}>
          {GOODS.map((g) => (
            <li key={g.id}>
              <button type="button" disabled={!stock[g.id]} onClick={() => add(g.id, [g.id])} style={{ "--spice": g.colour }}>
                <i />
                <b>{g.name[tongue]}</b>
                <span>{money(g.price)}</span>
                <small>{stock[g.id] ? w.left(stock[g.id]) : w.out}</small>
              </button>
            </li>
          ))}
          <li className={s.trio}>
            <button type="button" disabled={!canTake(stock, BUNDLE.takes)} onClick={() => add(BUNDLE.id, BUNDLE.takes)}>
              <i />
              <b>{w.trio}</b>
              <span>{money(BUNDLE.price)}</span>
              <small>{canTake(stock, BUNDLE.takes) ? w.left(Math.min(...BUNDLE.takes.map((t) => stock[t]))) : w.out}</small>
            </button>
          </li>
        </ul>
      </div>

      <div className={s.receipt} aria-live="polite" lang={tongue}>
        <label lang={lang}>
          {c.ship}{" "}
          <select value={where} onChange={(e) => setWhere(e.target.value)}>
            {PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {count ? (
          <dl>
            <div>
              <dt>{w.sub}</dt>
              <dd>{money(sums.subtotal)}</dd>
            </div>
            {sums.taxes.map((x) => (
              <div key={x.name}>
                <dt>
                  {x.name} {x.rate}%
                </dt>
                <dd>{money(x.amount)}</dd>
              </div>
            ))}
            <div className={s.total}>
              <dt>{w.total}</dt>
              <dd>{money(sums.total)}</dd>
            </div>
          </dl>
        ) : (
          <p>{w.empty}</p>
        )}
        {count ? (
          <Button
            quiet
            lang={lang}
            onClick={() => {
              setCart({});
              setStock(START_STOCK);
              sand.clear();
            }}
          >
            {c.reset}
          </Button>
        ) : null}
      </div>
      <p className={s.note}>{c.note}</p>
    </div>
  );
}
