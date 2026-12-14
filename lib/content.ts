import fs from "node:fs";
import path from "node:path";

/**
 * Site content lives in /content, one JSON file per item:
 *   content/work/*.json          client and concept projects (the work index)
 *   content/experiments/*.json   lab experiments
 *   content/case-studies/*.json  case studies
 * Each folder has a _template.json to copy. Files starting with "_" are ignored.
 * Every section lists its items newest first, by "date" (YYYY-MM-DD).
 */

export type WorkItem = {
  slug: string;
  title: string;
  client: string;
  type: "Client" | "Concept";
  roles: string[];
  video: string;
  date: string;
};

export type Experiment = {
  slug: string;
  title: string;
  summary?: string;
  video: string;
  date: string;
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
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data.date))) throw new Error(`${file}: "date" must look like 2026-01-15`);
      return { slug: f.replace(/\.json$/, ""), ...data } as T;
    })
    .sort((a, b) => String((b as { date: string }).date).localeCompare(String((a as { date: string }).date)));
}

export const getWork = () =>
  load<WorkItem>("work", ["title", "client", "type", "video", "date"]).map((w) => ({ ...w, roles: w.roles ?? [] }));
export const getExperiments = () => load<Experiment>("experiments", ["title", "video", "date"]);
export const getCaseStudies = () => load<CaseStudy>("case-studies", ["client", "stat", "headline", "summary", "video", "date"]);
