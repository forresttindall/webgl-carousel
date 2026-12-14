import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AutoVideo from "@/components/AutoVideo";
import CardIn from "@/components/CardIn";
import DecodeTitle from "@/components/DecodeTitle";
import HexField from "@/components/HexField";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import SiteCredit from "@/components/SiteCredit";
import SocialLinks from "@/components/SocialLinks";
import VimeoClip from "@/components/VimeoClip";
import VimeoPlayer from "@/components/VimeoPlayer";
import { SplitFlap } from "@/components/text";
import { getExperiments, getProject, getProjects, getWork, type Film, type Project } from "@/lib/content";
import { ORG_ID, PERSON_ID, pageMeta, SITE_URL } from "@/lib/seo";
import "@/app/styles/home.css";
import "@/app/styles/case-study.css";
import "@/app/styles/project.css";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getProjects().map((p) => ({ slug: p.slug }));

const pad = (n: number) => String(n).padStart(2, "0");
const fullName = (p: Project) => (p.client ? `${p.title} — ${p.client}` : p.title);
const describe = (p: Project) => (p.brief ?? `${p.title}, by Zax Labs.`).replace(/\s+/g, " ");
const ratio = (f: Film) => f.aspect.replace("/", " / ");
const tall = (f: Film) => { const [w, h] = f.aspect.split("/").map(Number); return h > w; };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug)!;
  return pageMeta({
    title: fullName(p),
    description: describe(p).length > 160 ? `${describe(p).slice(0, 157).replace(/\s+\S*$/, "")}…` : describe(p),
    path: `/projects/${p.slug}`,
    image: { url: p.poster, width: 1280, height: 720, alt: `${p.title} film still` },
  });
}

/** A numbered section label, in the case study's style: (03) Storyboards ........ Everlearn.IO */
function Meta({ n, k, side }: { n: number; k: string; side: string }) {
  return <div className="about-meta"><span><b>({pad(n)})</b> {k}</span><span>{side}</span></div>;
}

function Frame({ film, title, poster, label = "Play the film" }: { film: Film; title: string; poster?: string; label?: string }) {
  return (
    <div className={`cs-frame pj-frame${tall(film) ? " pj-frame--tall" : ""}`} style={{ aspectRatio: ratio(film) }} data-reveal="">
      {poster
        ? <VimeoPlayer id={film.vimeo} hash={film.hash} poster={poster} title={title} label={label} />
        : <VimeoClip id={film.vimeo} hash={film.hash} poster={film.poster} title={title} />}
    </div>
  );
}

/** One project: its film, the brief, what was made, the process material, credits, then on to the next project. */
export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const all = getProjects();
  const next = all.find((x) => x.slug === p.next) ?? all[(all.indexOf(p) + 1) % all.length];
  // the card's loop, when the project has one, makes the hero move; otherwise its still drifts slowly
  const loop = [...getWork(), ...getExperiments()].find((x) => x.slug === p.slug)?.video;
  const side = p.client ?? "Zax Labs";
  const reel = p.label === "Reel";
  let n = 0;

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: fullName(p),
    description: describe(p),
    url: `${SITE_URL}/projects/${p.slug}`,
    image: `${SITE_URL}${p.poster}`,
    creator: { "@id": PERSON_ID },
    publisher: { "@id": ORG_ID },
    ...(p.client && { about: { "@type": "Organization", name: p.client } }),
    video: {
      "@type": "VideoObject",
      name: fullName(p),
      description: describe(p),
      thumbnailUrl: `${SITE_URL}${p.poster}`,
      embedUrl: `https://player.vimeo.com/video/${p.film.vimeo}`,
    },
    inLanguage: "en-US",
  };

  return (
    <main className="cs pj">
      <JsonLd data={ld} />
      <header className="cs-hero pj-hero" id="top">
        <div className="cs-hero-v">
          {loop
            ? <AutoVideo src={loop} />
            // eslint-disable-next-line @next/next/no-img-element
            : <img className="pj-still" src={p.poster} alt="" />}
        </div>
        <div className="cs-hero-in">
          <p className="cs-k pj-k">
            <Link href="/work" className="pj-back">← Made in the Lab</Link>
            <span>{p.label}{p.client && <> · {p.client}</>}</span>
          </p>
          <DecodeTitle as="h1" className="cs-title pj-title" trigger="load" lines={[{ segs: [p.title] }]} />
          {p.roles && <ul className="cs-specs pj-roles">{p.roles.map((r) => <li key={r}>{r}</li>)}</ul>}
        </div>
      </header>

      <section className="cs-sec">
        <Meta n={++n} k={reel ? "The reel" : "The film"} side={side} />
        <Frame film={p.film} title={fullName(p)} poster={p.poster} label={reel ? "Watch the reel" : "Play the film"} />
      </section>

      {(p.brief || p.made || p.feature) && (
        <section className="cs-sec">
          <Meta n={++n} k="The brief" side={side} />
          {p.brief && <p className="pj-brief" data-reveal="">{p.brief}</p>}
          <div className="cs-cols pj-cols" data-reveal="">
            {p.made ? <div><span className="pj-label">What I made</span><p className="cs-p">{p.made}</p></div> : <span />}
            {p.feature && (
              <Link className="pj-feature" href={p.feature.href}>
                <span className="pj-label">{p.feature.kicker}</span>
                <strong>{p.feature.title}</strong>
                <span className="cs-p">{p.feature.text}</span>
                <span className="pj-feature-cta">{p.feature.cta.replace(/\s*→$/, "")} <span aria-hidden="true">→</span></span>
              </Link>
            )}
          </div>
        </section>
      )}

      {p.films?.length ? (
        <section className="cs-sec">
          <Meta n={++n} k={p.films.length > 1 ? "More films" : p.films[0].caption ?? "One more film"} side={side} />
          <div className={`pj-films${p.films.length > 1 ? " pj-films--2" : ""}`}>
            {p.films.map((f, i) => (
              <figure key={f.vimeo} className="pj-film">
                {/* an experiment's studies are silent loops; anything else is a film with sound, behind its poster */}
                <Frame film={f} title={f.caption ?? `${p.title}, film ${i + 2}`} poster={p.label === "Experiment" ? undefined : f.poster} />
                {f.caption && p.films!.length > 1 && <figcaption className="pj-cap">{f.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {p.sections?.map((s) => {
        if (s.type === "phone") return (
          <section className="cs-sec cs-split" key={s.title}>
            <div>
              <Meta n={++n} k={s.kicker} side={side} />
              <h2 className="cs-h" data-reveal="">{s.title}</h2>
              <p className="cs-p" data-reveal="">{s.text}</p>
              <ul className="cs-specs" data-reveal="">{s.specs.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="cs-phone" data-reveal=""><AutoVideo src={s.video} /></div>
          </section>
        );
        if (s.type === "images") return (
          <section className="cs-sec" key={s.title}>
            <Meta n={++n} k={s.title} side={`${pad(s.items.length)} frames`} />
            <ul className={`pj-grid${s.items.length > 4 ? " pj-grid--3" : ""}`} data-reveal="">
              {s.items.map((x) => (
                // eslint-disable-next-line @next/next/no-img-element
                <li key={x.src}><img src={x.src} alt={x.alt} loading="lazy" /></li>
              ))}
            </ul>
          </section>
        );
        return (
          <section className="cs-sec" key={s.title}>
            <Meta n={++n} k={s.title} side={`${pad(s.items.length)} clips`} />
            <ul className="pj-clips" data-reveal="">
              {s.items.map((c, i) => (
                <li key={c.vimeo} className={tall(c) ? "is-tall" : c.aspect.split("/")[0] === c.aspect.split("/")[1] ? "is-square" : ""}>
                  <div className="pj-clip" style={{ aspectRatio: ratio(c) }}>
                    <VimeoClip id={c.vimeo} hash={c.hash} poster={c.poster} title={c.caption ?? `${s.title} ${i + 1}`} />
                  </div>
                  {c.caption && <span className="pj-cap"><b>{pad(i + 1)}</b> {c.caption}</span>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {p.credits?.length ? (
        <section className="cs-sec">
          <Meta n={++n} k="Credits" side={side} />
          <ul className="pj-credits" data-reveal="">
            {p.credits.map((c) => <li key={c.name}><span>{c.name}</span><span>{c.role}</span></li>)}
          </ul>
        </section>
      ) : null}

      <section className="cs-end pj-end">
        <CardIn />
        <HexField className="hexfield--foot" offset={1} fade="up" />
        <Link className="pj-next" href={`/projects/${next.slug}`} data-reveal="">
          <span className="pj-next-k">Next project <span>{next.label}{next.client && <> · {next.client}</>}</span></span>
          <span className="pj-next-row">
            <span className="pj-next-t"><SplitFlap text={next.title} rise /></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={next.poster} alt="" loading="lazy" />
          </span>
        </Link>
        <div className="about-foot">
          <span>© 2026 Zax Labs LLC</span>
          <SocialLinks />
          <SiteCredit />
          <Link href="/work">← All work</Link>
        </div>
      </section>
      <Reveal />
    </main>
  );
}
