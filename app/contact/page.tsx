import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import CrtField from "@/components/CrtField";
import DecodeTitle from "@/components/DecodeTitle";
import EnterOnLoad from "@/components/EnterOnLoad";
import "../styles/contact.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with Zax Labs, a motion design studio in Boise, Idaho.",
};

const INFO = [
  ["Studio", "Zax Labs"],
  ["Based", "Boise, Idaho · working remotely"],
  ["Availability", "Booking from January"],
  ["Typical scope", "Projects from around $6.5K, scoped to fit"],
];

export default function ContactPage() {
  return (
    <EnterOnLoad className="contact-page">
      <CrtField className="ct-crt" />
      <main className="ct">
        <div className="ct-meta" data-in="" style={{ "--d": 0 } as React.CSSProperties}>
          <span><b>(04)</b> Contact</span>
          <span><span className="blink">■</span> Booking from January</span>
        </div>

        <DecodeTitle
          as="h1"
          className="ct-title"
          trigger="load"
          lines={[
            { segs: ["Let’s build"] },
            { segs: ["something"], indent: true },
            { segs: ["that ", { em: "moves" }, "."] },
          ]}
        />

        <div className="ct-grid">
          <div data-in="" style={{ "--d": 2 } as React.CSSProperties}>
            <dl className="ct-info">
              {INFO.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <p className="ct-note">Placeholder: this form isn&rsquo;t connected yet, so nothing you type here is sent anywhere.</p>
          </div>
          <ContactForm />
        </div>

        <footer className="ct-foot">
          <span>© 2026 Zax Labs LLC</span>
          <span>Boise, Idaho · Working remotely</span>
          <Link href="/">← Back to work</Link>
        </footer>
      </main>
    </EnterOnLoad>
  );
}
