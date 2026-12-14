import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Contact Zax Labs";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "Contact", lines: ["Let’s build", "something", "that moves."], sub: "Start a project with Zax Labs", image: "contact", focus: 0.5 });
}
