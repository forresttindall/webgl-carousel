import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Zax Labs, a motion design studio in Boise, Idaho";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "A video design studio", lines: ["See it like", "you mean it"], sub: "Product launches · Reels · Titles · Logo animation · Brand films", image: "home", focus: 0.44 });
}
