import { useEffect, useRef, useState } from "react";
import { useCopy } from "../../lib/i18n.jsx";
import Button, { Choice } from "../../ui/Button.jsx";
import { createSystem } from "./engine.js";
import s from "./Verify.module.css";

const copy = {
  en: {
    who: { a: "Waiter 1", b: "Waiter 2", api: "API", ledger: "Ledger", bank: "Bank" },
    msg: { check: "Check this payment", claim: "Claim reference", taken: "Already claimed", claimed: "Claimed", used: "Refused, already used", look: "Seen this before?", unseen: "Not yet", ask: "Did it arrive?", completed: "Yes, completed", pending: "Still pending", "wrong-account": "Paid to someone else", timeout: "No answer", record: "Mark as used", paid: "Paid", release: "Release reference" },
    receipt: "Payment receipt", ref: "Reference", amount: "Amount", birr: "birr", kind: "What the bank will say",
    kinds: { good: "Paid", pending: "Pending", wrong: "Wrong account", down: "No answer" },
    scan: "Scan it", again: "Scan it again", race: "Two waiters at once", fresh: "New receipt",
    guard: "Claim before asking the bank",
    idle: "Scan the receipt. Then try to use it a second time.",
    busy: "Checking.",
    verdict: { paid: "Accepted. This reference can't be used again.", used: "Refused. Someone has already used this reference.", pending: "Not accepted yet. The transfer hasn't completed.", "wrong-account": "Not accepted. The money went to a different account.", timeout: "Couldn't check. The reference was released, so you can try again." },
    raceGood: "One accepted, one refused. The claim is what makes that certain.",
    raceBad: "Both accepted: the café has been paid once and served twice. Turn the claim back on.",
    raceFail: "Neither was accepted, and the reference is free to try again.",
    diagram: "Messages between the services", quiet: "Nothing sent yet. Each message will show up here as it happens.", note: "A simulation in your browser. No bank is contacted.",
  },
  am: {
    who: { a: "አስተናጋጅ 1", b: "አስተናጋጅ 2", api: "API", ledger: "መዝገብ", bank: "ባንክ" },
    msg: { check: "ክፍያውን አረጋግጥ", claim: "ቁጥሩን ያዝ", taken: "አስቀድሞ ተይዟል", claimed: "ተይዟል", used: "ተከልክሏል፣ ጥቅም ላይ ውሏል", look: "ከዚህ በፊት ታይቷል?", unseen: "ገና", ask: "ገንዘቡ ደርሷል?", completed: "አዎ፣ ተጠናቋል", pending: "በሂደት ላይ", "wrong-account": "ለሌላ ሰው ተከፍሏል", timeout: "መልስ የለም", record: "ጥቅም ላይ ውሏል በል", paid: "ተከፍሏል", release: "ቁጥሩን ልቀቅ" },
    receipt: "የክፍያ ደረሰኝ", ref: "መለያ ቁጥር", amount: "መጠን", birr: "ብር", kind: "ባንኩ የሚመልሰው",
    kinds: { good: "ተከፍሏል", pending: "በሂደት ላይ", wrong: "የተሳሳተ ሒሳብ", down: "መልስ የለም" },
    scan: "ስካን አድርግ", again: "እንደገና ስካን አድርግ", race: "ሁለት አስተናጋጆች በአንዴ", fresh: "አዲስ ደረሰኝ",
    guard: "ባንኩን ከመጠየቅ በፊት ቁጥሩን ያዝ",
    idle: "ደረሰኙን ስካን ያድርጉ። ከዚያ ለሁለተኛ ጊዜ ለመጠቀም ይሞክሩ።",
    busy: "በማረጋገጥ ላይ።",
    verdict: { paid: "ተቀባይነት አግኝቷል። ይህ ቁጥር ዳግም አይሠራም።", used: "ተከልክሏል። ይህ ቁጥር አስቀድሞ ጥቅም ላይ ውሏል።", pending: "ገና ተቀባይነት አላገኘም። ዝውውሩ አልተጠናቀቀም።", "wrong-account": "ተቀባይነት አላገኘም። ገንዘቡ ወደ ሌላ ሒሳብ ገብቷል።", timeout: "ማረጋገጥ አልተቻለም። ቁጥሩ ተለቋል፣ እንደገና መሞከር ይችላሉ።" },
    raceGood: "አንዱ ተቀባይነት አገኘ፣ ሌላው ተከለከለ። ይህን እርግጠኛ የሚያደርገው ቁጥሩን አስቀድሞ መያዝ ነው።",
    raceBad: "ሁለቱም ተቀባይነት አገኙ፤ ካፌው አንድ ጊዜ ተከፍሎት ሁለት ጊዜ አስተናገደ። መያዣውን መልሰው ያብሩ።",
    raceFail: "ሁለቱም ተቀባይነት አላገኙም፣ ቁጥሩን እንደገና መሞከር ይቻላል።",
    diagram: "በአገልግሎቶች መካከል የሚተላለፉ መልእክቶች", quiet: "ገና ምንም አልተላከም። እያንዳንዱ መልእክት ሲላክ እዚህ ይታያል።", note: "በአሳሽዎ ውስጥ የሚሠራ ማስመሰያ ነው። ምንም ባንክ አይገናኝም።",
  },
};

const LANES = ["a", "b", "api", "ledger", "bank"];
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newRef = () => Array.from({ length: 10 }, () => LETTERS[(Math.random() * LETTERS.length) | 0]).join("");
const newReceipt = () => ({ ref: newRef(), amount: 150 + Math.round(Math.random() * 170) * 5 });

export default function Verify() {
  const c = useCopy(copy);
  const [receipt, setReceipt] = useState(newReceipt);
  const [kind, setKind] = useState("good");
  const [guard, setGuard] = useState(true);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const [scans, setScans] = useState(0);
  const run = useRef(0);
  const system = useRef(null);
  const alive = useRef(true);

  if (!system.current) {
    system.current = createSystem((from, to, msg, mood) => {
      if (alive.current) setLog((l) => [...l, { from, to, msg, mood, id: `${run.current}-${l.length}` }]);
    });
  }
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const begin = () => {
    run.current++;
    setBusy(true);
    setLog([]);
    setVerdict(null);
    setScans((n) => n + 1);
  };
  const finish = (v) => {
    if (!alive.current) return;
    setBusy(false);
    setVerdict(v);
  };

  const scan = async () => {
    begin();
    const r = await system.current.check("a", receipt.ref, kind, guard);
    finish({ text: c.verdict[r], good: r === "paid" });
  };
  const race = async () => {
    const next = newReceipt();
    setReceipt(next);
    system.current.reset();
    begin();
    const both = await Promise.all([
      system.current.check("a", next.ref, kind, guard),
      system.current.check("b", next.ref, kind, guard),
    ]);
    const paid = both.filter((r) => r === "paid").length;
    finish({ text: paid === 2 ? c.raceBad : paid === 1 ? c.raceGood : c.raceFail, good: paid === 1 });
  };
  const fresh = () => {
    setReceipt(newReceipt());
    setScans(0);
    setLog([]);
    setVerdict(null);
  };

  return (
    <div className={s.verify}>
      <div className={s.left}>
        <div className={s.receipt} data-verdict={verdict ? (verdict.good ? "good" : "bad") : ""}>
          <b>{c.receipt}</b>
          <dl>
            <div>
              <dt>{c.ref}</dt>
              <dd>{receipt.ref}</dd>
            </div>
            <div>
              <dt>{c.amount}</dt>
              <dd>
                {receipt.amount.toLocaleString("en", { minimumFractionDigits: 2 })} {c.birr}
              </dd>
            </div>
          </dl>
          {busy ? <i className={s.beam} /> : null}
        </div>
        <p className={s.verdict} aria-live="polite">
          {verdict ? verdict.text : busy ? c.busy : c.idle}
        </p>
        <div className={s.actions}>
          <Button disabled={busy} onClick={scan}>
            {scans ? c.again : c.scan}
          </Button>
          <Button quiet disabled={busy} onClick={race}>
            {c.race}
          </Button>
          <Button quiet disabled={busy || !scans} onClick={fresh}>
            {c.fresh}
          </Button>
        </div>
      </div>

      <div className={s.right}>
        <div className={s.lanes} role="log" aria-label={c.diagram}>
          <ol className={s.heads} aria-hidden="true">
            {LANES.map((l) => (
              <li key={l}>{c.who[l]}</li>
            ))}
          </ol>
          {log.length ? null : <p className={s.quiet}>{c.quiet}</p>}
          <ol className={s.messages}>
            {log.map((m) => {
              const a = LANES.indexOf(m.from);
              const b = LANES.indexOf(m.to);
              const lo = Math.min(a, b);
              return (
                <li
                  key={m.id}
                  data-dir={b > a ? "right" : "left"}
                  data-mood={m.mood}
                  style={{ "--from": lo, "--span": Math.abs(b - a) }}
                >
                  <span>
                    <span className="visually-hidden">
                      {c.who[m.from]}, {c.who[m.to]}:{" "}
                    </span>
                    {c.msg[m.msg]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className={s.settings}>
          <div>
            <p id="bank-says">{c.kind}</p>
            <Choice small label={c.kind} value={kind} onChange={setKind} options={["good", "pending", "wrong", "down"].map((k) => ({ value: k, label: c.kinds[k] }))} />
          </div>
          <label className={s.guard}>
            <input type="checkbox" role="switch" checked={guard} onChange={(e) => setGuard(e.target.checked)} />
            {c.guard}
          </label>
        </div>
        <p className={s.note}>{c.note}</p>
      </div>
    </div>
  );
}
