import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { useCopy } from "./lib/i18n.jsx";
import { goToSection } from "./lib/scroll.js";
import { TransitionProvider } from "./ui/Transition.jsx";
import Header from "./ui/Header.jsx";
import Home from "./pages/Home.jsx";
import Work from "./pages/Work.jsx";
import Case from "./pages/Case.jsx";
import Missing from "./pages/Missing.jsx";

const copy = { en: { skip: "Skip to content" }, am: { skip: "ወደ ይዘቱ ዝለል" } };

function ScrollReset() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (hash) {
      goToSection(hash.slice(1));
    } else if (type !== "POP") {
      scrollTo(0, 0);
    }
  }, [pathname, hash, type]);
  return null;
}

export default function App() {
  const c = useCopy(copy);
  return (
    <TransitionProvider>
      <a className="skip" href="#content">
        {c.skip}
      </a>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<Case />} />
        {/* Addresses from the previous site */}
        <Route path="/projects/*" element={<Navigate to="/work" replace />} />
        <Route path="/archieve" element={<Navigate to="/work" replace />} />
        <Route path="/about" element={<Navigate to="/#years" replace />} />
        <Route path="/contact" element={<Navigate to="/#contact" replace />} />
        <Route path="*" element={<Missing />} />
      </Routes>
      <ScrollReset />
    </TransitionProvider>
  );
}
