import type { Metadata } from "next";

/**
 * Canonical origin for links, Open Graph URLs and the sitemap.
 * Set NEXT_PUBLIC_SITE_URL to the real domain (https://www.zaxlabs.com, the host its current sitemap uses) once the site moves there;
 * until then it falls back to the Vercel production URL.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/**
 * Search engines may only index the site on its real domain. Without NEXT_PUBLIC_SITE_URL (the vercel.app demo)
 * every page says noindex, so this copy never competes with the studio's live site in search results.
 */
export const INDEXABLE = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export const SITE = {
  name: "Zax Labs",
  legalName: "Zax Labs LLC",
  founder: "Zach Hawkins",
  founderTitle: "Motion Designer and Director",
  email: "zach@zaxlabs.com",
  // same description the live zaxlabs.com uses, so search snippets stay consistent through the move
  description:
    "Video and motion design studio. Branded content, films, product launches, explainers, logo animations and product renders, plus content ecosystem strategy.",
  // shown in the footer, as on the live zaxlabs.com
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/zach-hawkins-creative/" },
    { label: "Instagram", href: "https://www.instagram.com/zax_labs/" },
  ],
  // every profile, for structured data
  sameAs: [
    "https://www.linkedin.com/in/zach-hawkins-creative/",
    "https://www.instagram.com/zax_labs/",
    "https://vimeo.com/zaxlabsdesign",
    "https://www.youtube.com/@zaxlabs",
  ],
  knowsAbout: [
    "Motion design", "Animation", "2D animation", "3D animation", "Video production", "Product launch videos",
    "Explainer videos", "Logo animation", "Product renders", "Brand films",
  ],
  locale: "en_US",
  city: "Boise",
  region: "ID",
  country: "US",
};

export const ORG_ID = `${SITE_URL}/#business`;
export const PERSON_ID = `${SITE_URL}/#zach`;

/** Metadata for one page: title, description, canonical URL, and matching Open Graph / Twitter tags. */
export function pageMeta({
  title,
  description,
  path,
  absoluteTitle = false,
  image,
}: {
  title: string;
  description: string;
  path: string;
  /** use the title as-is instead of "Title — Zax Labs" */
  absoluteTitle?: boolean;
  /** a share image, when the page has no opengraph-image file of its own */
  image?: { url: string; width: number; height: number; alt: string };
}): Metadata {
  const full = absoluteTitle ? title : `${title} | ${SITE.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: SITE.locale,
      url: path,
      title: full,
      description,
      ...(image && { images: [image] }),
    },
    twitter: { card: "summary_large_image", title: full, description, ...(image && { images: [image.url] }) },
  };
}
