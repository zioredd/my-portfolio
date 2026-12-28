import { Component, Suspense } from "react";
import { useCopy } from "../lib/i18n.jsx";
import { useOnScreen } from "../lib/motion.js";
import s from "./Machine.module.css";

const copy = {
  en: { loading: "Setting up", failed: "This part didn't load. Reload the page to try again." },
  am: { loading: "በማዘጋጀት ላይ", failed: "ይህ ክፍል አልተጫነም። እንደገና ለመሞከር ገጹን ያድሱ።" },
};

// One machine failing must not take the rest of the page with it.
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function Machine({ work }) {
  const c = useCopy(copy);
  const [ref, near] = useOnScreen({ margin: "900px 0px", once: true });
  const { Machine: Piece } = work;
  const waiting = (
    <div className={s.waiting}>
      <i />
      <span className="visually-hidden">{c.loading}</span>
    </div>
  );
  return (
    <div ref={ref}>
      <Guard fallback={<p className={s.failed}>{c.failed}</p>}>
        {near ? (
          <Suspense fallback={waiting}>
            <Piece />
          </Suspense>
        ) : (
          waiting
        )}
      </Guard>
    </div>
  );
}
