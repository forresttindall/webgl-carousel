"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { SplitFlap } from "./text";

/**
 * Public Web3Forms access key: it only lets the form send to the inbox it was created for,
 * so it is safe in the browser. Set NEXT_PUBLIC_WEB3FORMS_KEY in .env.local and on Vercel.
 */
const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const ENDPOINT = "https://api.web3forms.com/submit";

const BUDGETS = [
  { value: "under-3k", label: "Under $3K" },
  { value: "3-6k", label: "$3K–$6K" },
  { value: "6-9k", label: "$6K–$9K" },
  { value: "9k-plus", label: "$9K+" },
];
const REQUIRED = ["name", "email", "message"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const d = (n: number) => ({ "--d": n }) as CSSProperties;

type Tone = "idle" | "busy" | "ok" | "err";
const IDLE = { tone: "idle" as Tone, text: "Name, email and project are required" };

/** Inquiry form: validates, then sends through Web3Forms to the studio's inbox. */
export default function ContactForm() {
  const [status, setStatus] = useState(IDLE);
  const [invalid, setInvalid] = useState<Set<string>>(new Set());
  const busy = status.tone === "busy";

  const field = (name: string) => (invalid.has(name) ? " invalid" : "");
  const clearInvalid = (name: string) => {
    if (!invalid.has(name)) return;
    const next = new Set(invalid); next.delete(name); setInvalid(next);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    // bots fill the hidden field; pretend it worked and send nothing
    if (data.botcheck) { form.reset(); setStatus({ tone: "ok", text: "Sent. Thanks for reaching out." }); return; }

    const bad = new Set<string>(REQUIRED.filter((k) => !data[k]?.trim()));
    if (data.email?.trim() && !EMAIL_RE.test(data.email.trim())) bad.add("email");
    setInvalid(bad);
    if (bad.size) {
      setStatus({ tone: "err", text: bad.has("email") && data.email?.trim() ? "That email doesn’t look right" : "Add your name, email and project" });
      form.querySelector<HTMLElement>(`[name="${REQUIRED.find((k) => bad.has(k))}"]`)?.focus();
      return;
    }

    if (!ACCESS_KEY) {
      setStatus({ tone: "err", text: "The form isn’t set up yet (missing access key)" });
      return;
    }

    setStatus({ tone: "busy", text: "Sending…" });
    const budget = BUDGETS.find((b) => b.value === data.budget)?.label ?? "Not given";
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `New inquiry from ${data.name.trim()}${data.company?.trim() ? `, ${data.company.trim()}` : ""}`,
          from_name: "Zax Labs website",
          replyto: data.email.trim(), // replying in the inbox goes straight to the sender
          name: data.name.trim(),
          company: data.company?.trim() || "Not given",
          email: data.email.trim(),
          budget,
          message: data.message.trim(),
          botcheck: "",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);
      form.reset();
      setStatus({ tone: "ok", text: "Sent. Thanks, you’ll hear back soon." });
    } catch {
      setStatus({ tone: "err", text: "Couldn’t send just now. Please try again in a moment." });
    }
  };

  return (
    <form className="ct-form" noValidate onSubmit={onSubmit} aria-busy={busy}>
      {/* honeypot: hidden from people, irresistible to bots */}
      <input className="hp" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className={`field${field("name")}`} data-in="" style={d(3)}>
        <label htmlFor="f-name"><i>01</i>Name</label>
        <input id="f-name" name="name" autoComplete="name" placeholder="First and last" required
          aria-invalid={invalid.has("name")} onInput={() => clearInvalid("name")} />
      </div>
      <div className="field" data-in="" style={d(4)}>
        <label htmlFor="f-co"><i>02</i>Company</label>
        <input id="f-co" name="company" autoComplete="organization" placeholder="Studio or brand" />
      </div>
      <div className={`field wide${field("email")}`} data-in="" style={d(5)}>
        <label htmlFor="f-mail"><i>03</i>Email</label>
        <input id="f-mail" name="email" type="email" autoComplete="email" placeholder="you@company.com" required
          aria-invalid={invalid.has("email")} onInput={() => clearInvalid("email")} />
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
      <div className={`field wide${field("message")}`} data-in="" style={d(7)}>
        <label htmlFor="f-msg"><i>05</i>Project</label>
        <textarea id="f-msg" name="message" placeholder="What are you making, where will it live, and when do you need it?" required
          aria-invalid={invalid.has("message")} onInput={() => clearInvalid("message")} />
      </div>
      <div className="ct-actions" data-in="" style={d(8)}>
        <span className={`ct-status ${status.tone}`} role="status" aria-live="polite">{status.text}</span>
        <button className="send" type="submit" aria-label="Send inquiry" disabled={busy}>
          <span className="send-txt" aria-hidden="true"><SplitFlap text={busy ? "Sending…" : "Send inquiry"} /></span>
          <span className="arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
          </span>
        </button>
      </div>
    </form>
  );
}
