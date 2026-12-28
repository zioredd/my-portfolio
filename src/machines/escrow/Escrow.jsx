import { useMemo, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import { mulberry } from "../name-net/net.js";
import Button, { Choice } from "../../ui/Button.jsx";
import { START, act, balances } from "./ledger.js";
import s from "./Escrow.module.css";

const PRICE = { ETB: 24000, USD: 160 };

const copy = {
  en: {
    painting: "A generated painting for sale", pay: "Pay with", etb: "Chapa, birr", usd: "PayPal, dollars",
    acts: { buy: "Buy the painting", ship: "Ship it", deliver: "Confirm delivery", withdraw: "Withdraw earnings", refund: "Refund the buyer" },
    state: { listed: "For sale", paid: "Paid, waiting to ship", shipped: "On its way", delivered: "Delivered", withdrawn: "Artist paid out", refunded: "Refunded" },
    tanks: { held: "Held", seller: "Artist can withdraw", fee: "Commission", bank: "In the artist's bank" },
    accounts: { buyer: "Buyer", held: "Held", seller: "Artist", fee: "Commission", bank: "Bank" },
    refuse: {
      buy: "This painting has already been sold. Start again to sell another.",
      ship: { listed: "Nobody has bought it yet, so there's nothing to ship.", other: "It has already left the studio, or the sale is over." },
      deliver: { listed: "There's no order to deliver.", paid: "It can't be delivered before it ships.", other: "Delivery is already settled." },
      withdraw: { listed: "Nothing has been earned yet.", paid: "The money is held until delivery is confirmed.", shipped: "Still on its way. The money is held until delivery is confirmed.", refunded: "The buyer got their money back, so there's nothing to withdraw.", other: "Already withdrawn." },
      refund: { listed: "There's no payment to refund.", refunded: "Already refunded.", other: "Delivery was confirmed and the artist has been credited. This one goes to a dispute." },
    },
    from: "From", to: "To", amount: "Amount", empty: "No money has moved yet.", again: "Start again",
    hint: "Try the buttons out of order. The rules decide what is allowed.",
    note: "A model of the escrow rules, with a sample price and a sample 10% commission. No payment is made.",
  },
  am: {
    painting: "ለሽያጭ የቀረበ በኮምፒውተር የተፈጠረ ሥዕል", pay: "የክፍያ መንገድ", etb: "ቻፓ፣ በብር", usd: "PayPal፣ በዶላር",
    acts: { buy: "ሥዕሉን ግዛ", ship: "ላክ", deliver: "መድረሱን አረጋግጥ", withdraw: "ገቢውን አውጣ", refund: "ለገዢው መልስ" },
    state: { listed: "ለሽያጭ የቀረበ", paid: "ተከፍሏል፣ መላክ ይጠብቃል", shipped: "በመንገድ ላይ", delivered: "ደርሷል", withdrawn: "ለሠዓሊው ተከፍሏል", refunded: "ገንዘቡ ተመልሷል" },
    tanks: { held: "የተያዘ", seller: "ሠዓሊው ማውጣት የሚችለው", fee: "ኮሚሽን", bank: "በሠዓሊው ባንክ" },
    accounts: { buyer: "ገዢ", held: "የተያዘ", seller: "ሠዓሊ", fee: "ኮሚሽን", bank: "ባንክ" },
    refuse: {
      buy: "ይህ ሥዕል አስቀድሞ ተሸጧል። ሌላ ለመሸጥ እንደገና ይጀምሩ።",
      ship: { listed: "ገና ማንም አልገዛውም፣ የሚላክ ነገር የለም።", other: "አስቀድሞ ተልኳል ወይም ሽያጩ አብቅቷል።" },
      deliver: { listed: "የሚደርስ ትዕዛዝ የለም።", paid: "ሳይላክ ሊደርስ አይችልም።", other: "የመድረሱ ጉዳይ ተጠናቋል።" },
      withdraw: { listed: "ገና የተገኘ ገቢ የለም።", paid: "መድረሱ እስኪረጋገጥ ገንዘቡ ይያዛል።", shipped: "ገና በመንገድ ላይ ነው። መድረሱ እስኪረጋገጥ ገንዘቡ ይያዛል።", refunded: "ገንዘቡ ለገዢው ተመልሷል፣ የሚወጣ ነገር የለም።", other: "አስቀድሞ ወጥቷል።" },
      refund: { listed: "የሚመለስ ክፍያ የለም።", refunded: "አስቀድሞ ተመልሷል።", other: "መድረሱ ተረጋግጦ ለሠዓሊው ገቢ ሆኗል። ይህ ወደ ቅሬታ ይሄዳል።" },
    },
    from: "ከ", to: "ወደ", amount: "መጠን", empty: "ገና ምንም ገንዘብ አልተንቀሳቀሰም።", again: "እንደገና ጀምር",
    hint: "አዝራሮቹን ያለ ቅደም ተከተል ይሞክሩ። የሚፈቀደውን ደንቦቹ ይወስናሉ።",
    note: "የገንዘብ መያዣ ደንቦቹ ሞዴል ነው፤ ዋጋው እና የ10% ኮሚሽኑ ናሙናዎች ናቸው። ምንም ክፍያ አይፈጸምም።",
  },
};

// A different little painting for every sale.
function Painting({ seed, label }) {
  const shapes = useMemo(() => {
    const r = mulberry(seed * 101 + 3);
    const inks = ["#ff7a1a", "#0b2b26", "#1a3bff", "#ffc60b", "#d3155b", "#17a589", "#f1f4ec"];
    const ground = inks[(r() * inks.length) | 0];
    const paints = inks.filter((c) => c !== ground);
    const petals = Array.from({ length: 24 }, (_, i) => {
      const x = 40 + r() * 220;
      const y = 40 + r() * 300;
      const k = 105 - i * 3.4 + r() * 25;
      const pts = Array.from({ length: 5 }, (__, a) => {
        const t = (a / 5) * 6.283 + r() * 0.8;
        const q = k * (0.45 + r() * 0.75);
        return [x + Math.cos(t) * q, y + Math.sin(t) * q];
      });
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map((n) => n.toFixed(1)).join(" ");
      const d = pts.map((p, a) => {
        const n = pts[(a + 1) % 5];
        return `${a ? "" : `M${mid(pts[4], p)}`}Q${p.map((v) => v.toFixed(1)).join(" ")} ${mid(p, n)}`;
      });
      return { d: `${d.join("")}Z`, fill: paints[(r() * paints.length) | 0] };
    });
    return { ground, petals };
  }, [seed]);
  return (
    <svg className={s.canvas} viewBox="0 0 300 380" role="img" aria-label={label}>
      <rect width="300" height="380" fill={shapes.ground} />
      {shapes.petals.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
}

export default function Escrow() {
  const c = useCopy(copy);
  const [sale, setSale] = useState(START);
  const [currency, setCurrency] = useState("ETB");
  const [seed, setSeed] = useState(4);
  const price = PRICE[currency];
  const sum = balances(sale.entries);
  const money = (n) => new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 }).format(n).replace(/\u00a0/, " ");
  const go = (a) => setSale(act(sale, a, price));

  let message = c.hint;
  if (sale.refusal) {
    const r = c.refuse[sale.refusal.action];
    message = typeof r === "string" ? r : r[sale.refusal.state] ?? r.other;
  }

  return (
    <div className={s.escrow} data-state={sale.state}>
      <figure className={s.easel}>
        <div className={s.crate}>
          <Painting seed={seed} label={c.painting} />
        </div>
        <figcaption>
          <b>{c.state[sale.state]}</b> <span>{money(price)}</span>
        </figcaption>
      </figure>

      <div className={s.desk}>
        <div className={s.row}>
          <Choice
            small
            label={c.pay}
            value={currency}
            onChange={(v) => {
              setCurrency(v);
              setSale(START);
            }}
            options={[
              { value: "ETB", label: c.etb },
              { value: "USD", label: c.usd },
            ]}
          />
        </div>
        <div className={s.acts}>
          {["buy", "ship", "deliver", "withdraw"].map((a) => (
            <Button key={a} onClick={() => go(a)}>
              {c.acts[a]}
            </Button>
          ))}
          <Button quiet onClick={() => go("refund")}>
            {c.acts.refund}
          </Button>
          <Button
            quiet
            onClick={() => {
              setSale(START);
              setSeed(seed + 1);
            }}
          >
            {c.again}
          </Button>
        </div>
        <p className={s.message} data-refused={!!sale.refusal} aria-live="polite">
          {message}
        </p>

        <div className={s.tanks}>
          {["held", "seller", "fee", "bank"].map((k) => (
            <div key={k} className={s.tank} data-k={k}>
              <i style={{ transform: `scaleY(${sum[k] / price})` }} />
              <b>{money(sum[k])}</b>
              <span>{c.tanks[k]}</span>
            </div>
          ))}
        </div>

        <table className={s.ledger}>
          <thead>
            <tr>
              <th scope="col">{c.from}</th>
              <th scope="col">{c.to}</th>
              <th scope="col">{c.amount}</th>
            </tr>
          </thead>
          <tbody>
            {sale.entries.length ? (
              sale.entries.map((e, i) => (
                <tr key={i}>
                  <td>{c.accounts[e.from]}</td>
                  <td>{c.accounts[e.to]}</td>
                  <td>{money(e.n)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3}>{c.empty}</td>
              </tr>
            )}
          </tbody>
        </table>
        <p className={s.note}>{c.note}</p>
      </div>
    </div>
  );
}
