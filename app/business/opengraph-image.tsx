import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Zax Labs: video and motion design for brands";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "For business", title: "For brands worth seeing", sub: "Launch films, product renders and brand films that make products clear." });
}
