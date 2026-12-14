import Link from "next/link";
import SiteCredit from "@/components/SiteCredit";
import { SITE } from "@/lib/seo";
import CardIn from "./CardIn";
import HexField from "./HexField";
import DecodeTitle from "./DecodeTitle";
import { SplitFlap } from "./text";
import { DELIVERABLES } from "@/lib/projects";

export type Variant = "studio" | "business" | "freelance";
const pad = (n: number) => String(n).padStart(2, "0");

const STATS = [
  { n: "15+", label: ["Years making video", "& motion graphics"] },
  { n: "2×", label: ["Revenue for PerceptView", "after the video datasheets"] },
  { n: "06", label: ["Steps, from first call", "to final export"] },
];

const BIO: Record<"studio" | "freelance", string[]> = {
  studio: [
    "Zax Labs is the studio of Zach Hawkins: motion designer, animator and editor, based in Boise and working with teams anywhere.",
    "For over fifteen years he has turned products and ideas into film, mixing storytelling, design, animation and a fair amount of technology to make complicated things feel clear.",
    "The work spans launch films and product renders for clients, and an ongoing run of experiments: procedural animation, programmatic type, and tools that may become the next technique.",
  ],
  freelance: [
    "Hi, I’m Zach: motion designer, animator and video editor, based in Boise, Idaho.",
    "I’ve been making videos and motion graphics for over 15 years, using storytelling, design, animation and technology to explore how to communicate ideas. I’ve helped brands sell products, make better experiences and stand out in the market.",
    "I own projects end to end, from first call to final export, with minimal hand-holding. Zax Labs is where I experiment, develop and explore.",
  ],
};

type Step = { title: string; body: string; tags: string[] };

/** How a project runs, for brands (studio and business pages). */
const STEPS: Step[] = [
  { title: "Define", body: "Goals, placements, scope and timeline get agreed before anything is made.", tags: ["Scope", "Timeline", "Goals"] },
  { title: "Discover", body: "Product, audience and market research, then a few clear directions to choose from.", tags: ["Research", "Audience", "Directions"] },
  { title: "Plan", body: "Script, storyboards, styleframes and sound, so you see the film before it's built.", tags: ["Script", "Boards", "Styleframes"] },
  { title: "Build", body: "Animation, 3D and edit, made against a locked plan with no open questions.", tags: ["2D", "3D", "Edit"] },
  { title: "Refine", body: "Two rounds of review and polish to get every frame right.", tags: ["2 Rounds", "Review", "Polish"] },
  { title: "Deliver", body: "Final exports in every format you need, labeled and ready to ship.", tags: ["All formats", "Labeled", "Ready"] },
];

/** How Zach fits into a studio's or agency's team (freelance page). */
const FIT: Step[] = [
  { title: "Tools", body: "After Effects, Blender, Photoshop and Illustrator, plus Premiere and Audition. Happy to work in your files.", tags: ["After Effects", "Blender", "Adobe CC"] },
  { title: "Workflow", body: "Remote, in your channels. Messages answered within one business day, with progress updates daily, weekly or at the milestones we agree on.", tags: ["Slack", "Google Meet", "Signal"] },
  { title: "Turnaround", body: "1–2 weeks, typically. Every timeline is scoped to the project and covers pre-production, production and revisions. Based in Mountain Time.", tags: ["1–2 weeks", "Mountain Time"] },
  { title: "Handoff", body: "Production ready: everything labeled, organized and easy to find, packaged for current and future projects.", tags: ["Labeled", "Organized", "Reusable"] },
];

const WHY = [
  { title: "Agency-level output", body: "The cinematic polish you’d expect from a big shop, from footage to full 3D." },
  { title: "Built around you", body: "One point of contact who learns your business, your audience and your goals." },
  { title: "Without the overhead", body: "No account managers or layers of markup. More of your budget ends up on screen." },
];

const OFFERS = [
  { k: "Starter", title: "Logo animation", body: "2D logo animations for web, mobile, social and video: simple loops that lift the experience. Two rounds of revisions, delivered within a week.", note: "Built for simple marks. Bigger logos and brand systems get a custom quote.", price: "$1,000", unit: "Flat" },
  { k: "Starter", title: "Hero shot", body: "One 5–10 second 3D product shot in a clean, studio-style scene. Two rounds of revisions, finished in about two weeks.", note: "Full environments and simulations are a bigger conversation.", price: "$2,500", unit: "Flat" },
  { k: "Custom", title: "Need more?", body: "Bigger work is booked by the day on first and second holds, and most projects run 5–10 days. Send your dates and we’ll scope it together.", note: "Logo systems, motion libraries, full 3D scenes.", price: "By the day", unit: "5–10 days typical" },
];

const PAGES = [
  { href: "/", label: "Studio", v: "studio" },
  { href: "/business", label: "For business", v: "business" },
  { href: "/freelance", label: "Freelance", v: "freelance" },
];

export default function About({ n = 3, cases = false, lab = true, variant = "studio" }: { n?: number; cases?: boolean; lab?: boolean; variant?: Variant }) {
  const free = variant === "freelance";
  const steps = free ? FIT : STEPS;
  const cta = "Start a project →";
  const index = [
    { href: "#work", label: "Work" },
    ...(cases ? [{ href: "#case-study", label: "Case study" }] : []),
    ...(lab ? [{ href: "#lab", label: "Experiments" }] : []),
    { href: "#about", label: "About" },
    { href: "/work", label: "All work" },
  ];
  // the pitch comes before the bio: How it works (home), Why + How it works (business), How I fit in + Offers (freelance)
  const why = (
      <div className="why">
        <div className="process-head" data-reveal="">
          <h3>Why Zax Labs</h3>
          <p>What it means<br />for your business</p>
        </div>
        <ol className="why-grid" data-reveal="">
          {WHY.map((w, i) => (
            <li key={w.title}><span className="why-n">{pad(i + 1)}</span><h4>{w.title}</h4><p>{w.body}</p></li>
          ))}
        </ol>
      </div>
  );
  const process = (
    <div className="process">
      <div className="process-head" data-reveal="">
        <h3>{free ? "How I fit in" : "How it works"}</h3>
        <p>{free ? <>Everything your producer<br />wants to know before booking</> : <>Index ({pad(n)}.1)<br />NDA friendly · W-9 ready</>}</p>
      </div>
      <ol className="steps" data-reveal="">
        {steps.map((s, i) => (
          <li className="step" tabIndex={0} key={s.title}>
            <span className="step-num">{pad(i + 1)}</span>
            <span className="step-plus" aria-hidden="true" />
            <div>
              <h4>{s.title}</h4>
              <div className="step-body">
                <div>
                  <p>{s.body}</p>
                  <div className="step-tags">{s.tags.map((t) => <span key={t}>{t}</span>)}</div>
                  <Link className="step-link" href="/contact">{cta}</Link>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <p className="process-note" data-reveal="">
        {free
          ? "Schedules on first and second holds · Ready to sign your NDA · W-9 ready"
          : "Every project gets a fixed quote after our first call, with a few options to choose from. Most start around $6,500, paid in milestones as the work is approved."}
      </p>
    </div>
  );
  const offers = (
      <div className="offers">
        <div className="process-head" data-reveal="">
          <h3>Offers</h3>
          <p>Fixed scope. Fixed price.<br />No surprises.</p>
        </div>
        <ol className="offer-grid" data-reveal="">
          {OFFERS.map((o, i) => (
            <li key={o.title}>
              <span className="why-n">{pad(i + 1)} · {o.k}</span>
              <h4>{o.title}</h4>
              <p>{o.body}</p>
              <p className="offer-note">{o.note}</p>
              <div className="offer-price"><strong>{o.price}</strong><span>{o.unit}</span></div>
              <Link className="step-link" href="/contact">{cta}</Link>
            </li>
          ))}
        </ol>
      </div>
  );
  return (
    <>
      <section className="about about--lead" aria-label={free ? "How I fit in and offers" : variant === "business" ? "Why Zax Labs and how it works" : "How it works"}>
        <CardIn />
        {free ? <>{process}{offers}</> : variant === "business" ? <>{why}{process}</> : process}
      </section>
    <section className="about" id="about">
      <CardIn />
      <HexField />
      <div className="about-meta" data-reveal="">
        <span><b>({pad(n)})</b> About</span>
        <span>Boise, Idaho — 43.6°N 116.2°W</span>
      </div>

      <DecodeTitle
        className="about-title"
        trigger="reveal"
        lines={free
          ? [{ segs: ["Hi, I’m"] }, { segs: [{ em: "Zach" }, "."], indent: true }]
          : [{ segs: ["Motion, design"] }, { segs: ["& ", { em: "story" }, ","], indent: true }, { segs: ["made to ", { em: "explain" }, "."] }]}
      />

      <div className="about-grid">
        <figure className="about-photo" data-reveal="">
          <img src="/about/zach.png" width={750} height={1015} alt="Portrait of Zach Hawkins" loading="lazy" />
          <figcaption><span>Zach Hawkins</span><span>{free ? "Motion designer · 2D, 3D, edit" : "Founder · Motion designer"}</span></figcaption>
        </figure>
        <div className="about-bio" data-reveal="">
          {BIO[free ? "freelance" : "studio"].map((p) => <p key={p}>{p}</p>)}
          <div className="about-stats">
            {(free ? [STATS[0], STATS[1], { n: "1–2", label: ["Weeks, typical", "turnaround"] }] : STATS).map((s) => (
              <div className="stat" key={s.n}>
                <strong>{s.n}</strong>
                <span>{s.label[0]}<br />{s.label[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="marquee" aria-label="Services">
        <div className="marquee-track">
          {DELIVERABLES.map((s) => <span key={s}>{s}</span>)}
          {DELIVERABLES.map((s) => <span key={s + "-2"} aria-hidden="true">{s}</span>)}
        </div>
      </div>


      <div className="about-cta" id="contact" data-reveal="">
        <div className="cta-copy">
          <p>{free
            ? "Send your dates and what you’re working on. I’ll reply within one business day."
            : "Have a project in mind? Most projects start around $6,500, and every one is scoped to fit your needs and budget."}</p>
        </div>
        <Link className="big-link" href="/contact" aria-label="Start a project">
          <span className="bl-txt" aria-hidden="true"><SplitFlap text="Start a *project*" rise /></span>{" "}
          <span className="arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
          </span>
        </Link>
      </div>
      <HexField className="hexfield--foot" offset={1} fade="up" />
      <nav className="foot-nav" aria-label="Footer">
        <div className="foot-col">
          <span className="foot-k">Index</span>
          <ul>{index.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
        </div>
        <div className="foot-col">
          <span className="foot-k">Work with Zach</span>
          <ul>{PAGES.filter((p) => p.v !== variant).map((p) => <li key={p.href}><Link href={p.href}>{p.label}</Link></li>)}</ul>
        </div>
        <div className="foot-col">
          <span className="foot-k">Contact</span>
          <ul><li><Link href="/contact">Start a project</Link></li></ul>
        </div>
        <div className="foot-col">
          <span className="foot-k">Follow</span>
          <ul>{SITE.social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener me">{s.label}</a></li>)}</ul>
        </div>
        <div className="foot-col foot-col--end">
          <a className="foot-top" href="#top">Back to top ↑</a>
        </div>
      </nav>
      <div className="about-foot">
        <span>© 2026 Zax Labs LLC</span>
        <span>Boise, Idaho · Working remotely</span>
        <SiteCredit />
      </div>
    </section>
    </>
  );
}
