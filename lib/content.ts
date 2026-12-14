import fs from "node:fs";
import path from "node:path";

/**
 * Site content lives in /content, one JSON file per item:
 *   content/work/*.json          client and concept projects (the work index)
 *   content/experiments/*.json   lab experiments
 *   content/case-studies/*.json  case studies
 *   content/projects/*.json      project pages, at /projects/<file name>
 * Each folder has a _template.json to copy. Files starting with "_" are ignored.
 * Work, experiments and case studies list newest first, by "date" (YYYY-MM-DD); projects by "order".
 * A work card or experiment links to the project page with the same file name, when there is one.
 */

export type WorkItem = {
  slug: string;
  title: string;
  client: string;
  type: "Client" | "Concept";
  roles: string[];
  video?: string;  // a short muted loop for the card
  poster?: string; // or a still, for work with no loop yet
  date: string;
  href?: string;   // filled in: the project page, if there is one
};

export type Experiment = {
  slug: string;
  title: string;
  summary?: string;
  video: string;
  date: string;
  href?: string;
};

export type CaseStudy = {
  slug: string;
  client: string;
  stat: string;
  headline: string;
  summary: string;
  video: string;
  project?: string; // what was made, for the facts row (e.g. "Animated video datasheets")
  year?: string;    // defaults to the year of `date`
  href?: string;
  date: string;
};

/** A film on Vimeo. aspect is "width/height", e.g. "16/9". hash is the private-link key, if the video has one. */
export type Film = { vimeo: string; hash?: string; aspect: string; caption?: string; poster?: string };

export type ProjectSection =
  | { type: "images"; title: string; items: { src: string; alt: string }[] }
  | { type: "clips"; title: string; items: Film[] }
  | { type: "phone"; kicker: string; title: string; text: string; specs: string[]; video: string };

export type Project = {
  slug: string;
  label: string;     // Client, Concept, Experiment, Reel…
  title: string;
  client?: string;
  roles?: string[];
  film: Film;        // the main film
  poster: string;    // a still of it: the hero, the next-project link and the work index
  brief?: string;
  made?: string;     // "What I made"
  feature?: { kicker: string; title: string; text: string; href: string; cta: string }; // a related project or result
  films?: Film[];    // more films under the main one
  sections?: ProjectSection[];
  credits?: { name: string; role: string }[];
  next?: string;     // slug of the next project
  order: number;
};

const ROOT = path.join(process.cwd(), "content");

function load<T>(folder: string, required: (keyof T)[]): T[] {
  const dir = path.join(ROOT, folder);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => {
      const file = path.join("content", folder, f);
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      } catch (e) {
        throw new Error(`${file} is not valid JSON: ${(e as Error).message}`);
      }
      const missing = required.filter((k) => data[k as string] === undefined || data[k as string] === "");
      if (missing.length) throw new Error(`${file} is missing: ${missing.join(", ")}`);
      if ("date" in data && !/^\d{4}-\d{2}-\d{2}$/.test(String(data.date))) throw new Error(`${file}: "date" must look like 2026-01-15`);
      return { slug: f.replace(/\.json$/, ""), ...data } as T;
    })
    .sort((a, b) => String((b as { date: string }).date).localeCompare(String((a as { date: string }).date)));
}

export const getProjects = () =>
  load<Project>("projects", ["label", "title", "film", "poster", "order"]).sort((a, b) => a.order - b.order);
export const getProject = (slug: string) => getProjects().find((p) => p.slug === slug);
const pageFor = (slug: string) => (fs.existsSync(path.join(ROOT, "projects", `${slug}.json`)) ? `/projects/${slug}` : undefined);

export const getWork = () =>
  load<WorkItem>("work", ["title", "client", "type", "date"]).map((w) => {
    if (!w.video && !w.poster) throw new Error(`content/work/${w.slug}.json needs a "video" or a "poster"`);
    return { ...w, roles: w.roles ?? [], href: pageFor(w.slug) };
  });
export const getExperiments = () =>
  load<Experiment>("experiments", ["title", "video", "date"]).map((x) => ({ ...x, href: pageFor(x.slug) }));
export const getCaseStudies = () => load<CaseStudy>("case-studies", ["client", "stat", "headline", "summary", "video", "date"]);
