import About from "@/components/About";
import AutoVideo from "@/components/AutoVideo";
import Carousel from "@/components/Carousel";
import HeroTitle from "@/components/HeroTitle";
import Reveal from "@/components/Reveal";
import { CARDS } from "@/lib/projects";
import "./styles/home.css";

export default function Home() {
  return (
    <>
      <header className="hero" id="top">
        {/* Zax Labs hero reel (portrait cut on tall screens) */}
        <AutoVideo>
          <source media="(max-aspect-ratio: 4/5)" src="/videos/zax/hero-phone.mp4" type="video/mp4" />
          <source src="/videos/zax/hero-desktop.mp4" type="video/mp4" />
        </AutoVideo>
        <div className="hero-ui">
          <HeroTitle lines={[{ segs: ["Ideas,"] }, { segs: ["in motion"], right: true }]} />
          <div className="hero-row">
            <span>Motion designer &amp; animator / Boise, ID</span>
            <span>2D / 3D / Renders / Edit</span>
            <span><span className="blink">■</span> Booking from January</span>
            <span className="r">Scroll ↓</span>
          </div>
        </div>
      </header>

      <div className="stack">
        <section className="stack-item carousel" id="work">
          <Carousel />
        </section>
        {CARDS.map((c) => (
          <section className="stack-item" id={c.id} key={c.src}>
            <AutoVideo src={c.src} />
          </section>
        ))}
        <About />
      </div>
      <Reveal />
    </>
  );
}
