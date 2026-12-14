import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "PerceptView case study by Zax Labs";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "Case study · PerceptView", title: "Eyes on the skies", sub: "Video datasheets, 3D renders and animation for a counter-drone company. 2× revenue." });
}
