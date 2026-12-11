import Link from "next/link";
import CrtField from "./CrtField";
import DecodeTitle from "./DecodeTitle";
import { SplitFlap } from "./text";

const STATS = [
  { n: "15+", label: ["Years making video", "& motion graphics"] },
  { n: "2×", label: ["Revenue for PerceptView", "after the video datasheets"] },
  { n: "06", label: ["Steps, from first call", "to final export"] },
];

const SERVICES = ["Product Launches", "Reels", "Titles", "Logo Animation", "Infographics", "Brand Films", "Product Renders"];

const STEPS = [
  { title: "Define", body: "Goals, placements, scope and timeline get agreed before anything is made.", tags: ["Scope", "Timeline", "Goals"] },
  { title: "Discover", body: "Product, audience and market research, then a few clear directions to choose from.", tags: ["Research", "Audience", "Directions"] },
  { title: "Plan", body: "Script, storyboards, styleframes and sound, so you see the film before it's built.", tags: ["Script", "Boards", "Styleframes"] },
  { title: "Build", body: "Animation, 3D and edit, made against a locked plan with no open questions.", tags: ["2D", "3D", "Edit"] },
  { title: "Refine", body: "Two rounds of review and polish to get every frame right.", tags: ["2 Rounds", "Review", "Polish"] },
  { title: "Deliver", body: "Final exports in every format you need, labeled and ready to ship.", tags: ["All formats", "Labeled", "Ready"] },
];

export default function About() {
  return (
    <section className="about" id="about">
      <CrtField />
      <div className="about-meta" data-reveal="">
        <span><b>(03)</b> About the Lab</span>
        <span>Boise, Idaho — 43.6°N 116.2°W</span>
      </div>

      <DecodeTitle
        className="about-title"
        trigger="reveal"
        lines={[
          { segs: ["Motion, design"] },
          { segs: ["& ", { em: "story" }, ","], indent: true },
          { segs: ["made in a ", { em: "lab" }, "."] },
        ]}
      />

      <div className="about-grid">
        <div className="about-stats" data-reveal="">
          {STATS.map((s) => (
            <div className="stat" key={s.n}>
              <strong>{s.n}</strong>
              <span>{s.label[0]}<br />{s.label[1]}</span>
            </div>
          ))}
        </div>
        <div className="about-bio" data-reveal="">
          <p>Zax Labs is the studio of Zach Hawkins: motion designer, animator and editor, based in Boise and working with teams anywhere.</p>
          <p>For over fifteen years he has turned products and ideas into film, mixing storytelling, design, animation and a fair amount of technology to make complicated things feel clear.</p>
          <p>The work spans launch films and product renders for clients, and an ongoing run of experiments: procedural animation, programmatic type, and tools that may become the next technique.</p>
        </div>
      </div>

      <div className="marquee" aria-label="Services">
        <div className="marquee-track">
          {SERVICES.map((s) => <span key={s}>{s}</span>)}
          {SERVICES.map((s) => <span key={s + "-2"} aria-hidden="true">{s}</span>)}
        </div>
      </div>

      <div className="process">
        <div className="process-head" data-reveal="">
          <h3>How it works</h3>
          <p>Index (03.1)<br />NDA friendly · W-9 ready</p>
        </div>
        <ol className="steps" data-reveal="">
          {STEPS.map((s, i) => (
            <li className="step" tabIndex={0} key={s.title}>
              <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="step-plus" aria-hidden="true" />
              <div>
                <h4>{s.title}</h4>
                <div className="step-body">
                  <div>
                    <p>{s.body}</p>
                    <div className="step-tags">{s.tags.map((t) => <span key={t}>{t}</span>)}</div>
                    <Link className="step-link" href="/contact">Start a project →</Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="about-cta" id="contact" data-reveal="">
        <span className="status"><span className="nav-dot" aria-hidden="true" />Booking from January</span>
        <Link className="big-link" href="/contact" aria-label="Start a project">
          <span className="bl-txt" aria-hidden="true"><SplitFlap text="Start a *project*" rise /></span>{" "}
          <span className="arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
          </span>
        </Link>
      </div>
      <CrtField className="crt--foot" offset={1} />
      <div className="about-foot">
        <span>© 2026 Zax Labs LLC</span>
        <span>Boise, Idaho · Working remotely</span>
      </div>
    </section>
  );
}
