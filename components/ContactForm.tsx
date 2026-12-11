"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { SplitFlap } from "./text";

const BUDGETS = [
  { value: "under-3k", label: "Under $3K" },
  { value: "3-6k", label: "$3K–$6K" },
  { value: "6-9k", label: "$6K–$9K" },
  { value: "9k-plus", label: "$9K+" },
];
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/** Placeholder inquiry form: nothing is sent anywhere yet, it just says so. */
export default function ContactForm() {
  const [status, setStatus] = useState({ text: "Form not connected yet", on: false, key: 0 });
  const statusRef = useRef<HTMLSpanElement>(null);

  // replay the status flash on every submit
  useEffect(() => {
    if (!status.on) return;
    const el = statusRef.current!;
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  }, [status]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStatus((s) => ({ text: "Placeholder: not sent. The form will be wired up later.", on: true, key: s.key + 1 }));
  };

  return (
    <form className="ct-form" noValidate onSubmit={onSubmit}>
      <div className="field" data-in="" style={d(3)}>
        <label htmlFor="f-name"><i>01</i>Name</label>
        <input id="f-name" name="name" autoComplete="name" placeholder="First and last" />
      </div>
      <div className="field" data-in="" style={d(4)}>
        <label htmlFor="f-co"><i>02</i>Company</label>
        <input id="f-co" name="company" autoComplete="organization" placeholder="Studio or brand" />
      </div>
      <div className="field wide" data-in="" style={d(5)}>
        <label htmlFor="f-mail"><i>03</i>Email</label>
        <input id="f-mail" name="email" type="email" autoComplete="email" placeholder="you@company.com" />
      </div>
      <fieldset className="field wide" data-in="" style={d(6)}>
        <legend><i>04</i>Budget</legend>
        <div className="chips">
          {BUDGETS.map((b) => (
            <label key={b.value}>
              <input type="radio" name="budget" value={b.value} />
              <span>{b.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field wide" data-in="" style={d(7)}>
        <label htmlFor="f-msg"><i>05</i>Project</label>
        <textarea id="f-msg" name="message" placeholder="What are you making, where will it live, and when do you need it?" />
      </div>
      <div className="ct-actions" data-in="" style={d(8)}>
        <span ref={statusRef} className="ct-status" role="status">{status.text}</span>
        <button className="send" type="submit" aria-label="Send inquiry">
          <span className="send-txt" aria-hidden="true"><SplitFlap text="Send inquiry" /></span>
          <span className="arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
          </span>
        </button>
      </div>
    </form>
  );
}
