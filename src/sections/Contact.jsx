import { useRef, useState } from "react";
import { useCopy } from "../lib/i18n.jsx";
import { SITE } from "../content/site.js";
import Button from "../ui/Button.jsx";
import s from "./Contact.module.css";

const copy = {
  en: {
    title: "That's the bottom. Say hello.",
    line: "I'm open to full-stack, backend and machine learning work, remote or in Addis Ababa.",
    fname: "First name", lname: "Last name", mail: "Your email", message: "What are you working on?",
    send: "Send message", sending: "Sending", sent: "Message sent. I'll reply to the address you gave.",
    failed: "The message didn't go through. Try again, or write to me directly at the address on this page.",
    need: { from_fName: "Add your first name.", from_lName: "Add your last name.", from_email: "Add your email so I can reply.", message: "Write a line or two first." },
    badMail: "That email doesn't look complete. It should be like name@example.com.",
    copy: "Copy email address", copied: "Copied",
    software: "Software CV (PDF)", ai: "AI and ML CV (PDF)", elsewhere: "Elsewhere",
  },
  am: {
    title: "ታችኛው ይህ ነው። ሰላም ይበሉ።",
    line: "ለሙሉ-ስታክ፣ ለባክኤንድ እና ለማሽን ለርኒንግ ሥራዎች ክፍት ነኝ፤ በርቀትም ሆነ በአዲስ አበባ።",
    fname: "ስም", lname: "የአባት ስም", mail: "ኢሜይልዎ", message: "ምን እየሠሩ ነው?",
    send: "መልእክት ላክ", sending: "በመላክ ላይ", sent: "መልእክቱ ተልኳል። በሰጡት አድራሻ እመልሳለሁ።",
    failed: "መልእክቱ አልተላከም። እንደገና ይሞክሩ ወይም በዚህ ገጽ ባለው አድራሻ በቀጥታ ይጻፉልኝ።",
    need: { from_fName: "ስምዎን ያስገቡ።", from_lName: "የአባት ስምዎን ያስገቡ።", from_email: "እንድመልስልዎ ኢሜይልዎን ያስገቡ።", message: "በመጀመሪያ አንድ ሁለት መስመር ይጻፉ።" },
    badMail: "ኢሜይሉ የተሟላ አይመስልም። እንደ name@example.com መሆን አለበት።",
    copy: "ኢሜይሉን ቅዳ", copied: "ተቀድቷል",
    software: "የሶፍትዌር CV (PDF)", ai: "የAI እና ML CV (PDF)", elsewhere: "ሌሎች ቦታዎች",
  },
};

const FIELDS = ["from_fName", "from_lName", "from_email", "message"];

export default function Contact() {
  const c = useCopy(copy);
  const form = useRef(null);
  const [problems, setProblems] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | sent | failed
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData(form.current);
    const found = {};
    for (const name of FIELDS) if (!String(data.get(name)).trim()) found[name] = "need";
    if (!found.from_email && !/^\S+@\S+\.\S+$/.test(String(data.get("from_email")).trim())) found.from_email = "bad";
    setProblems(found);
    const first = FIELDS.find((n) => found[n]);
    if (first) {
      form.current.elements[first].focus();
      return;
    }
    setState("sending");
    try {
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.sendForm("service_enfi15m", "template_n6l6t3h", form.current, { publicKey: "sdUH7SNu2KnjDZ7j6" });
      setState("sent");
      form.current.reset();
    } catch {
      setState("failed");
    }
  };

  const field = (name, label, props = {}) => {
    const Tag = props.rows ? "textarea" : "input";
    return (
      <div className={s.field} data-name={name}>
        <label htmlFor={name}>{label}</label>
        <Tag id={name} name={name} aria-invalid={!!problems[name]} aria-describedby={`${name}-problem`} onInput={() => problems[name] && setProblems({ ...problems, [name]: undefined })} {...props} />
        <p id={`${name}-problem`}>{problems[name] ? (problems[name] === "bad" ? c.badMail : c.need[name]) : ""}</p>
      </div>
    );
  };

  return (
    <section id="contact" className={s.contact} data-ground="var(--sun)">
      <h2>{c.title}</h2>
      <div className={s.cols}>
        <div className={s.direct}>
          <p>{c.line}</p>
          <p className={s.mail}>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
          <div className={s.row}>
            <Button
              quiet
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(SITE.email);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  location.href = `mailto:${SITE.email}`;
                }
              }}
            >
              <span aria-live="polite">{copied ? c.copied : c.copy}</span>
            </Button>
          </div>
          <ul className={s.links}>
            <li>
              <a href={SITE.softwareCv} download>
                {c.software}
              </a>
            </li>
            <li>
              <a href={SITE.aiCv}>{c.ai}</a>
            </li>
          </ul>
          <ul className={s.links} aria-label={c.elsewhere}>
            <li>
              <a href={SITE.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={SITE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={SITE.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
            </li>
          </ul>
        </div>
        <form ref={form} className={s.form} onSubmit={submit} noValidate>
          {field("from_fName", c.fname, { autoComplete: "given-name" })}
          {field("from_lName", c.lname, { autoComplete: "family-name" })}
          {field("from_email", c.mail, { type: "email", autoComplete: "email", inputMode: "email" })}
          {field("message", c.message, { rows: 4 })}
          <div className={s.send}>
            <Button type="submit" disabled={state === "sending"}>
              {state === "sending" ? c.sending : c.send}
            </Button>
            <p role="status">{state === "sent" ? c.sent : state === "failed" ? c.failed : ""}</p>
          </div>
        </form>
      </div>
    </section>
  );
}
