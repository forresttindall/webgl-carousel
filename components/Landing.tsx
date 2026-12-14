import About from "@/components/About";
import AutoVideo from "@/components/AutoVideo";
import CaseStudies from "@/components/CaseStudies";
import Carousel from "@/components/Carousel";
import Clients from "@/components/Clients";
import HeroTitle from "@/components/HeroTitle";
import Lab from "@/components/Lab";
import Logo from "@/components/Logo";
import ReelButton from "@/components/ReelButton";
import Reveal from "@/components/Reveal";
import Rotator from "@/components/Rotator";
import { getCaseStudies, getExperiments, getWork } from "@/lib/content";
import type { Line } from "@/components/text";
import { DELIVERABLES, REEL } from "@/lib/projects";
import "@/app/styles/home.css";

/**
 * The landing page shared by every entry point. The hero and the case study change per page:
 *  - "studio"    /           default: social, search and everything else
 *  - "business"  /business   for brands
 *  - "freelance" /freelance  Zach as a freelance motion designer (experiments, no case study)
 * Below the hero, every page runs: clients → reel, flowing into the work index → (case study) → lab experiments → about.
 */
export type Variant = "studio" | "business" | "freelance";

const STUDIO_TITLES: Record<Exclude<Variant, "freelance">, Line[]> = {
  studio: [{ segs: ["See it like"] }, { segs: ["you mean it"], right: true }],
  business: [{ segs: ["For brands"] }, { segs: ["worth seeing"], right: true }],
};

function StudioHero({ variant }: { variant: "studio" | "business" }) {
  return (
    <>
      <HeroTitle lines={STUDIO_TITLES[variant]} />
      <hr className="hero-rule" />
      <div className="hero-foot">
        <div className="hero-id">
          <span className="hero-logo"><Logo /></span>
          <span>A video design studio</span>
        </div>
        <p className="hero-deliv">
          <span className="hero-k">We make</span>
          <Rotator words={DELIVERABLES} />
        </p>
        <ReelButton />
      </div>
    </>
  );
}

function FreelanceHero() {
  return (
    <>
      <HeroTitle lines={[{ segs: ["Zach Hawkins"] }]} />
      <hr className="hero-rule" />
      <div className="hero-foot">
        <div>
          <p className="hero-role">Motion Designer: 2D, 3D, &amp; Editing</p>
          <p className="hero-mood"><span className="blink">■</span> High-Viz Bold Vibes</p>
        </div>
        <ReelButton />
      </div>
    </>
  );
}

export default function Landing({ variant }: { variant: Variant }) {
  const work = getWork();
  const experiments = getExperiments();
  const cases = variant === "freelance" ? [] : getCaseStudies();

  // section numbers run in page order, so they stay right whichever sections a page shows
  // the reel and work index open the page unlabeled; the labeled sections after them are numbered from 01
  let n = 0;
  const num = { cases: cases.length ? ++n : 0, about: ++n };

  return (
    <>
      <header className={`hero hero--${variant === "freelance" ? "freelance" : "studio"}`} id="top">
        {/* Zax Labs hero reel (portrait cut on tall screens) */}
        <AutoVideo>
          <source media="(max-aspect-ratio: 4/5)" src="/videos/zax/hero-phone.mp4" type="video/mp4" />
          <source src="/videos/zax/hero-desktop.mp4" type="video/mp4" />
        </AutoVideo>
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-ui">
          {variant === "freelance" ? <FreelanceHero /> : <StudioHero variant={variant} />}
        </div>
      </header>

      <Clients />
      <div className="stack">
        {/* the reel opens the work index: full screen, it shrinks into the front card and hands over to the work when it ends */}
        <section className="stack-item carousel" id="work">
          <Carousel work={work} reel={REEL} />
        </section>
        <CaseStudies n={num.cases} items={cases} />
        <Lab items={experiments} />
        <About n={num.about} cases={num.cases > 0} lab={experiments.length > 0} variant={variant} />
      </div>
      <Reveal />
    </>
  );
}
