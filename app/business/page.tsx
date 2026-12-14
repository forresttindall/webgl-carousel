import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = {
  title: "For Brands Worth Seeing",
  description: "Zax Labs makes launch films, product renders, titles and brand films for brands worth seeing. A video design studio in Boise, Idaho.",
};

/** For-business landing page: brands and marketing teams. */
export default function Business() {
  return <Landing variant="business" />;
}
