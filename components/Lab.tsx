import Link from "next/link";
import AutoVideo from "@/components/AutoVideo";
import LabTitle from "@/components/LabTitle";
import type { Experiment } from "@/lib/content";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Lab experiments: a title that rises in and lifts away on scroll, then full-screen loops that stick while the
 * next slides over. Every card is numbered as a lab experiment, so experiments never read as client work.
 */
export default function Lab({ items }: { items: Experiment[] }) {
  if (!items.length) return null;
  return (
    <section className="lab" id="lab" aria-label="Lab experiments">
      <h2 className="sr-only">Experiments: new techniques, processes and ideas tested in the lab</h2>
      <LabTitle />
      {items.map((x, i) => (
        <div className="stack-item lab-card" key={x.slug} role="group" aria-label={`Experiment: ${x.title}`}>
          <AutoVideo src={x.video} />
          <div className="lab-label">
            <span className="lab-n">Exp. {pad(i + 1)} / {pad(items.length)} · Lab experiment</span>
            <h3>{x.title}</h3>
            {x.summary && <p>{x.summary}</p>}
            {x.href && <Link className="lab-link" href={x.href} aria-label={`See the experiment: ${x.title}`}>See the experiment <span aria-hidden="true">→</span></Link>}
          </div>
        </div>
      ))}
    </section>
  );
}
