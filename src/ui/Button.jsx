import s from "./Button.module.css";

// Solid for the main thing to do in a machine, `quiet` for everything else.
export default function Button({ quiet, as: Tag = "button", className = "", ...rest }) {
  return (
    <Tag
      {...(Tag === "button" ? { type: "button" } : {})}
      className={`${s.button} ${quiet ? s.quiet : ""} ${className}`}
      {...rest}
    />
  );
}

// A row of mutually exclusive choices.
export function Choice({ label, options, value, onChange, small }) {
  return (
    <div className={`${s.choice} ${small ? s.small : ""}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} lang={o.lang}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
