import { useCopy } from "../lib/i18n.jsx";
import NameNet from "../machines/name-net/NameNet.jsx";
import s from "./Hero.module.css";

const copy = {
  en: {
    title: "Zior Ezedin builds software from the interface down to the model.",
    where: "Full-stack and machine learning engineer in Addis Ababa.",
  },
  am: {
    title: "ዚኦር ኢዘዲን ከገጽታው እስከ ሞዴሉ ድረስ ሶፍትዌር ይገነባል።",
    where: "በአዲስ አበባ የሚገኝ የሙሉ-ስታክ እና የማሽን ለርኒንግ መሐንዲስ።",
  },
};

export default function Hero() {
  const c = useCopy(copy);
  return (
    <section className={s.hero} data-ground="var(--sun)">
      <NameNet />
      <div className={s.words}>
        <h1>{c.title}</h1>
        <p>{c.where}</p>
      </div>
    </section>
  );
}
