import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "PerceptView case study by Zax Labs";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "Case study · PerceptView", lines: ["Eyes on", "the skies."], sub: "2× revenue · Video datasheets · 3D renders · Animation", image: "case-study", focus: 0.5, light: true });
}
