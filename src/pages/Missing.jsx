import { useCopy } from "../lib/i18n.jsx";
import { useTitle } from "../lib/title.js";
import Button from "../ui/Button.jsx";
import { PageLink } from "../ui/Transition.jsx";

const copy = {
  en: { title: "There's no page at this address.", work: "See all work", home: "Go to the start" },
  am: { title: "በዚህ አድራሻ ምንም ገጽ የለም።", work: "ሁሉንም ሥራዎች ይመልከቱ", home: "ወደ መጀመሪያው ሂድ" },
};

export default function Missing() {
  const c = useCopy(copy);
  useTitle(c.title);
  return (
    <main
      id="content"
      data-ground="var(--rose)"
      style={{ minHeight: "100svh", background: "var(--rose)", padding: "var(--gutter)", display: "grid", alignContent: "center", gap: "2rem", "--machine-bg": "var(--rose)" }}
    >
      <h1 style={{ fontSize: "clamp(2.75rem, 1rem + 7vw, 8rem)", maxWidth: "12ch", fontStretch: "80%" }}>{c.title}</h1>
      <p style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <Button as={PageLink} to="/work">
          {c.work}
        </Button>
        <Button as={PageLink} quiet to="/">
          {c.home}
        </Button>
      </p>
    </main>
  );
}
