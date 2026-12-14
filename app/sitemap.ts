import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

/** /sitemap.xml: every public page, with the homepage weighted highest. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  type Page = [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]];
  const pages: Page[] = [
    ["/", 1, "monthly"],
    ["/business", 0.9, "monthly"],
    ["/freelance", 0.9, "monthly"],
    ["/case-study", 0.8, "yearly"],
    ["/work", 0.8, "monthly"],
    ["/contact", 0.6, "yearly"],
    ...getProjects().map((p): Page => [`/projects/${p.slug}`, 0.7, "yearly"]),
  ];
  return pages.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
