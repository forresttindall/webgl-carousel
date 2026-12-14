import { pageMeta, SITE } from "@/lib/seo";
import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = pageMeta({
  title: `${SITE.name} | Video and Motion Design Studio`,
  description: SITE.description,
  path: "/",
  absoluteTitle: true,
});

/** Default homepage: social, search and everything else. */
export default function Home() {
  return <Landing variant="studio" />;
}
