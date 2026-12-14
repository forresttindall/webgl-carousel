import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import SiteCredit from "@/components/SiteCredit";
import SocialLinks from "@/components/SocialLinks";
import ContactForm from "@/components/ContactForm";
import HexField from "@/components/HexField";
import DecodeTitle from "@/components/DecodeTitle";
import EnterOnLoad from "@/components/EnterOnLoad";
import "../styles/contact.css";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: "Start a project with Zax Labs, a motion design studio in Boise, Idaho. Tell us what you're making, where it will live and when you need it.",
  path: "/contact",
});

const INFO = [
  ["Studio", "Zax Labs"],
  ["Based", "Boise, Idaho · working remotely"],
  ["Typical scope", "Projects from around $6.5K, scoped to fit"],
];

export default function ContactPage() {
  return (
    <EnterOnLoad className="contact-page">
      <HexField className="ct-crt" />
      <main className="ct">
        <div className="ct-meta" data-in="" style={{ "--d": 0 } as React.CSSProperties}>
          <span><b>(04)</b> Contact</span>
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
          </div>
          <ContactForm />
        </div>

        <footer className="ct-foot">
          <span>© 2026 Zax Labs LLC</span>
          <span>Boise, Idaho · Working remotely</span>
          <SocialLinks />
          <SiteCredit />
          <Link href="/">← Back to work</Link>
        </footer>
      </main>
    </EnterOnLoad>
  );
}
