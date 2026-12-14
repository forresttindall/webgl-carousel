import { OG_CONTENT_TYPE, OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Zach Hawkins, freelance motion designer in Boise, Idaho";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ kicker: "Freelance", title: "Zach Hawkins, motion designer", sub: "2D, 3D and edit for studios and agencies." });
}
