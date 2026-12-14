import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Zax Labs, a motion design studio in Boise, Idaho";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "Motion design studio", title: "Ideas in motion", sub: "Launch films, product renders, video datasheets and animation." });
}
