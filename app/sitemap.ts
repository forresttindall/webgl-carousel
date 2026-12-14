import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** /sitemap.xml: every public page, with the homepage weighted highest. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "monthly"],
    ["/business", 0.9, "monthly"],
    ["/freelance", 0.9, "monthly"],
    ["/case-study", 0.8, "yearly"],
    ["/contact", 0.6, "yearly"],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
