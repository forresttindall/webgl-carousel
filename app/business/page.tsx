import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = pageMeta({
  title: "Video and Animation for Brands Worth Seeing",
  description: "Zax Labs makes launch films, product renders, video datasheets, titles and brand films for brands worth seeing. A video design studio in Boise, Idaho.",
  path: "/business",
});

/** For-business landing page: brands and marketing teams. */
export default function Business() {
  return <Landing variant="business" />;
}
