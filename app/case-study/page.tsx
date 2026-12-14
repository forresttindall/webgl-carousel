import JsonLd from "@/components/JsonLd";
import { ORG_ID, pageMeta, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import SiteCredit from "@/components/SiteCredit";
import SocialLinks from "@/components/SocialLinks";
import AutoVideo from "@/components/AutoVideo";
import CardIn from "@/components/CardIn";
import DecodeTitle from "@/components/DecodeTitle";
import HexField from "@/components/HexField";
import Reveal from "@/components/Reveal";
import VimeoPlayer from "@/components/VimeoPlayer";
import { SplitFlap } from "@/components/text";
import "@/app/styles/home.css";
import "@/app/styles/case-study.css";

export const metadata: Metadata = pageMeta({
  title: "Eyes on the Skies — PerceptView Case Study | Zax Labs",
  absoluteTitle: true,
  description: "How video datasheets, 3D product renders and animation built a visual brand for PerceptView, a counter-drone company in a facts-only industry, and helped double its revenue.",
  path: "/case-study",
});

const M = "/case-study";
const pad = (n: number) => String(n).padStart(2, "0");

const RESULTS = [
  { n: "2×", k: "Revenue growth", note: "In 2025, the year the video datasheets rolled out." },
  { n: "+116%", k: "Website traffic", note: "Year over year, after the videos went live." },
  { n: "3.4×", k: "More downloads", note: "Than the industry norm for datasheets: 17% against a typical 2–5%." },
  { n: "+233%", k: "More utility", note: "In video and visual content than projected." },
];
const SPECS = ["~60 sec", "Under 100 MB", "9:16 and 16:9 versions", "Optimized for encrypted mobile messaging"];
const INDUSTRIES = ["Mining", "Oil & Gas", "Utilities", "Railroads", "Telecommunications", "Construction sites"];
const PLATFORMS: [string, boolean][] = [
  ["Website", true], ["Industry publication", true], ["Direct outreach", true],
  ["Slide decks", false], ["RFIs & competitions", false], ["Events", false], ["Partner portals", false],
  ["Integration docs", false], ["Manuals", false], ["LinkedIn", false],
];
const QUOTES = [
  { q: "These videos are professional. They’re ‘sexy,’ and we find people really watch them and learn the most important information. It respects their time.", who: "Ross Lamm, PhD", role: "CEO, PerceptView" },
  { q: "Now our calls are around ‘tell me more about…’ rather than ‘what are the specs for…’", who: "Jen Kniss", role: "VP of Engineering, PerceptView" },
];

function Head({ n, k, title }: { n: number; k: string; title: React.ReactNode }) {
  return (
    <>
      <div className="about-meta"><span><b>({pad(n)})</b> {k}</span><span>PerceptView</span></div>
      <h2 className="cs-h" data-reveal="">{title}</h2>
    </>
  );
}

/** Case study: PerceptView, video datasheets, renders and a launch film for a counter-drone company. */
const ARTICLE_LD = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Eyes on the Skies — PerceptView Case Study",
  description: "How video datasheets, 3D product renders and animation built a visual brand for PerceptView and helped double its revenue.",
  url: `${SITE_URL}/case-study`,
  image: `${SITE_URL}/case-study/opengraph-image`,
  author: { "@id": ORG_ID },
  publisher: { "@id": ORG_ID },
  about: { "@type": "Organization", name: "PerceptView" },
  inLanguage: "en-US",
};

export default function CaseStudyPage() {
  return (
    <main className="cs">
      <JsonLd data={ARTICLE_LD} />
      <header className="cs-hero" id="top">
        {/* tall screens get the portrait cut; only the one that fits is downloaded */}
        <div className="cs-hero-v"><AutoVideo src={[{ media: "(max-aspect-ratio: 1/1)", src: `${M}/hero-mobile.mp4` }, { src: `${M}/hero-desktop.mp4` }]} /></div>
        <div className="cs-hero-in">
          <p className="cs-k">Case study · PerceptView · Counter-drone</p>
          <DecodeTitle as="h1" className="cs-title" trigger="load" lines={[{ segs: ["Eyes on"] }, { segs: ["the ", { em: "skies" }, "."] }]} />
          <p className="cs-lead">How video datasheets, 3D product renders and animation built a visual brand for a counter-drone company in a facts-only industry.</p>
        </div>
      </header>

      <section className="cs-sec">
        <div className="about-meta"><span><b>(01)</b> Results</span><span>2025 · year over year</span></div>
        <div className="cs-results">
          {RESULTS.map((r) => (
            <div className="cs-result" key={r.k} data-reveal="">
              <strong>{r.n}</strong>
              <span className="cs-result-k">{r.k}</span>
              <p>{r.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cs-sec">
        <Head n={2} k="The brief" title={<>Marketing for buyers who don’t buy marketing.</>} />
        <div className="cs-cols" data-reveal="">
          <span />
          <p className="cs-p">Government and defense buyers want facts, and their security rules make most sales material hard to even receive. So we designed a content strategy for how they already work: visually stunning, facts-first product videos, built to send over encrypted messaging and cellular networks, creating a new kind of buying experience in the counter-drone space.</p>
        </div>
      </section>

      <section className="cs-sec cs-split">
        <div>
          <Head n={3} k="Video datasheet · 550HD" title={<>The datasheet, reinvented for the phone.</>} />
          <p className="cs-p" data-reveal="">A one-minute video datasheet under 100 MB, sent as a file directly to decision-makers. No links, no security workarounds, no sales call required. Widescreen versions cover everything else.</p>
          <ul className="cs-specs" data-reveal="">{SPECS.map((s) => <li key={s}>{s}</li>)}</ul>
          <Link className="lab-link cs-more" href="/projects/video-datasheet" data-reveal="">See the Video Datasheet project <span aria-hidden="true">→</span></Link>
        </div>
        <div className="cs-phone" data-reveal=""><AutoVideo src={`${M}/datasheet-vertical.mp4`} /></div>
      </section>

      <section className="cs-sec">
        <Head n={4} k="Comparison loop · 550HD vs 785HD" title={<>The difference, at a glance.</>} />
        <div className="cs-frame" data-reveal=""><AutoVideo src={`${M}/comparison.mp4`} /></div>
      </section>

      <section className="cs-sec">
        <Head n={5} k="Product catalogue" title={<>The entire product suite, in stunning detail.</>} />
        <div className="cs-cols" data-reveal="">
          <span />
          <p className="cs-p">Every product in the line as a photoreal 3D render, in five angles and every color, ready to configure into the right system.</p>
        </div>
        <div className="cs-frame cs-frame--light" data-reveal=""><AutoVideo src={`${M}/configuration-360.mp4`} /></div>
        <ul className="cs-renders" data-reveal="">
          {Array.from({ length: 10 }, (_, i) => (
            <li key={i}><img src={`${M}/renders/${pad(i + 1)}.webp`} alt={`PerceptView hardware render, view ${i + 1} of 10`} loading="lazy" width={1200} height={1200} /></li>
          ))}
        </ul>
      </section>

      <section className="cs-sec">
        <Head n={6} k="Launch film · NPDU" title={<>One rugged box. Six new industries.</>} />
        <div className="cs-cols" data-reveal="">
          <ul className="cs-list">{INDUSTRIES.map((s) => <li key={s}>{s}</li>)}<li className="cs-list-more">Plus geology, environmental science, agriculture and more.</li></ul>
          <p className="cs-p">A network and power distribution unit that daisy-chains and takes a range of control inputs, for building networked systems in rugged, extreme environments. The film introduced it to six industries beyond defense.</p>
        </div>
        <Link className="lab-link cs-more" href="/projects/npdu" data-reveal="">See the NPDU Launch project <span aria-hidden="true">→</span></Link>
        <div className="cs-frame" data-reveal="">
          <VimeoPlayer id="1214110467" title="NPDU launch film"
                       poster="https://i.vimeocdn.com/video/2193648111-f7372285bdd11d0561c851c985ae65403cc29b543fc9366a53d335998a763707-d_1280" />
        </div>
      </section>

      <section className="cs-sec">
        <Head n={7} k="Exceeding expectations" title={<>Content that goes the extra mile.</>} />
        <div className="cs-cols" data-reveal="">
          <div>
            <ul className="cs-platforms">{PLATFORMS.map(([p, c]) => <li key={p} className={c ? "is-c" : ""}>{p}</li>)}</ul>
            <p className="cs-legend"><span className="is-c">Commissioned for</span><span>Grew into</span></p>
          </div>
          <p className="cs-p">Cinematic product visuals, designed with strategy in mind for 3 distinct purposes. Now used across 7 additional platforms and initiatives, from RFIs and manuals to partner portals, expanding the brand experience further. Visually stunning, functional business assets, still in use more than a year later.</p>
        </div>
      </section>

      <section className="cs-sec cs-quotes">
        {QUOTES.map((x) => (
          <figure key={x.who} data-reveal="">
            <blockquote>“{x.q}”</blockquote>
            <figcaption><span>{x.who}</span>{x.role}</figcaption>
          </figure>
        ))}
      </section>

      <section className="cs-end">
        <CardIn />
        <HexField className="hexfield--foot" offset={1} fade="up" />
        <div className="about-cta" data-reveal="">
          <div className="cs-end-copy">
            <p className="cs-p">Ready for the same treatment? Have a product or service that needs to look this good: beautiful, functional and unmistakably yours.</p>
          </div>
          <Link className="big-link" href="/contact" aria-label="Start a project">
            <span className="bl-txt" aria-hidden="true"><SplitFlap text="Start a *project*" rise /></span>{" "}
            <span className="arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
            </span>
          </Link>
        </div>
        <div className="about-foot">
          <span>© 2026 Zax Labs LLC</span>
          <SocialLinks />
          <SiteCredit />
          <Link href="/">← Back to work</Link>
        </div>
      </section>
      <Reveal />
    </main>
  );
}
