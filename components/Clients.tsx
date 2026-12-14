/** "In good company": client logos between the hero and the work. Heights are tuned so each mark reads at a similar weight. */
const CLIENTS = [
  { slug: "simplot", name: "Simplot", h: 30, w: 70 },
  { slug: "albertsons", name: "Albertsons", h: 46, w: 63 },
  { slug: "perceptview", name: "PerceptView", h: 24, w: 139 },
  { slug: "boise-design-week", name: "Boise Design Week", h: 38, w: 83 },
  { slug: "konnexion", name: "Konnexion Music Festival", h: 48, w: 52 },
  { slug: "full-tilt", name: "Full Tilt", h: 19, w: 115 },
  { slug: "superbase", name: "Superbase", h: 34, w: 81 },
];

export default function Clients() {
  return (
    <section className="clients" aria-labelledby="clients-k">
      <span className="clients-k" id="clients-k"><b>■</b> In good company</span>
      <ul className="clients-row">
        {CLIENTS.map((c) => (
          <li key={c.slug}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small static SVGs, no optimisation needed */}
            <img src={`/clients/${c.slug}.svg`} alt={c.name} width={c.w} height={c.h} style={{ "--h": `${c.h}px` } as React.CSSProperties} />
          </li>
        ))}
      </ul>
    </section>
  );
}
