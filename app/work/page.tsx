import type { Metadata } from "next";
import Link from "next/link";
import CardIn from "@/components/CardIn";
import DecodeTitle from "@/components/DecodeTitle";
import HexField from "@/components/HexField";
import HoverLoop from "@/components/HoverLoop";
import Reveal from "@/components/Reveal";
import SiteCredit from "@/components/SiteCredit";
import SocialLinks from "@/components/SocialLinks";
import { SplitFlap } from "@/components/text";
import { getCaseStudies, getExperiments, getProjects, getWork, type Project } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import "@/app/styles/home.css";
import "@/app/styles/case-study.css";
import "@/app/styles/project.css";

export const metadata: Metadata = pageMeta({
  title: "Work",
  description: "Every Zax Labs project, client work and concepts: launch films, titles, 3D product renders, video datasheets and lab experiments.",
  path: "/work",
  image: { url: "/projects/npdu/poster.jpg", width: 1280, height: 720, alt: "NPDU launch film still" },
});

const pad = (n: number) => String(n).padStart(2, "0");

/** Everything made in the lab: client work and concepts first, then the experiments, then the case study. */
export default function WorkPage() {
  const projects = getProjects();
  const loops = new Map([...getWork(), ...getExperiments()].map((x) => [x.slug, x.video]));
  const work = projects.filter((p) => p.label !== "Experiment");
  const lab = projects.filter((p) => p.label === "Experiment");
  const cs = getCaseStudies()[0];

  const Card = ({ p, i, total }: { p: Project; i: number; total: number }) => (
    <li data-reveal="">
      <Link className="wk-card" href={`/projects/${p.slug}`}>
        <span className="wk-media"><HoverLoop poster={p.poster} video={loops.get(p.slug)} /></span>
        <span className="wk-meta"><b>{pad(i + 1)}/{pad(total)}</b><span>{p.label}</span></span>
        <span className="wk-name">{p.client ? <>{p.client} <em>{p.title}</em></> : p.title}</span>
        {p.roles && <span className="wk-roles">{p.roles.join(" · ")}</span>}
      </Link>
    </li>
  );

  return (
    <main className="cs pj wk">
      <header className="wk-head" id="top">
        <p className="cs-k">Work · {pad(work.length)} projects · {pad(lab.length)} experiments</p>
        <DecodeTitle as="h1" className="cs-title pj-title" trigger="load" lines={[{ segs: ["Made in"] }, { segs: ["the ", { em: "lab" }] }]} />
        <p className="cs-lead">Every project, client work and concepts. Tags show what I made on each one.</p>
      </header>

      <section className="cs-sec wk-sec">
        <div className="about-meta"><span><b>(01)</b> Projects</span><span>Client work and concepts</span></div>
        <ul className="wk-grid">{work.map((p, i) => <Card key={p.slug} p={p} i={i} total={work.length} />)}</ul>
      </section>

      {lab.length > 0 && (
        <section className="cs-sec wk-sec">
          <div className="about-meta"><span><b>(02)</b> Experiments</span><span>New techniques, processes and ideas tested in the lab</span></div>
          <ul className="wk-grid wk-grid--3">{lab.map((p, i) => <Card key={p.slug} p={p} i={i} total={lab.length} />)}</ul>
        </section>
      )}

      <section className="cs-end pj-end">
        <CardIn />
        <HexField className="hexfield--foot" offset={1} fade="up" />
        {cs?.href && (
          <Link className="pj-next" href={cs.href} data-reveal="">
            <span className="pj-next-k">Keep exploring <span>Case study · {cs.client}</span></span>
            <span className="pj-next-row">
              <span className="pj-next-t"><SplitFlap text="Eyes on the skies" rise /></span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/projects/video-datasheet/poster.jpg" alt="" loading="lazy" />
            </span>
          </Link>
        )}
        <div className="about-foot">
          <span>© 2026 Zax Labs LLC</span>
          <SocialLinks />
          <SiteCredit />
          <Link href="/">← Home</Link>
        </div>
      </section>
      <Reveal />
    </main>
  );
}
