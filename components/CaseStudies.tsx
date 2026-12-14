import AutoVideo from "@/components/AutoVideo";
import type { CaseStudy } from "@/lib/content";

/**
 * Case studies: proof of results, set apart from the work. Built from the About section's parts (header row, lead line,
 * body copy, stat rows) so it reads as the same site: text on the left, the film on the right.
 */
export default function CaseStudies({ n, items }: { n: number; items: CaseStudy[] }) {
  if (!items.length) return null;
  return (
    <section className="case" id="case-study" aria-label="Case studies">
      <h2 className="sr-only">Case study: proof of results</h2>
      <div className="about-meta">
        <span><b>({String(n).padStart(2, "0")})</b> Case study</span>
        <span>Proof of results</span>
      </div>
      {items.map((c) => (
        <article className="case-item" key={c.slug} data-reveal="">
          <div className="case-copy">
            <span className="case-k">{c.client}{c.project ? <> · {c.project}</> : null} · {c.year ?? c.date.slice(0, 4)}</span>
            <h3 className="case-title">{c.stat} {c.headline}</h3>
            <p className="case-sum">{c.summary}</p>
            {c.href && <a className="step-link case-link" href={c.href}>Read the case study →</a>}
          </div>
          <div className="case-media">
            <AutoVideo src={c.video} />
          </div>
        </article>
      ))}
    </section>
  );
}
