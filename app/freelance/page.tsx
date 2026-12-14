import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = {
  title: "Zach Hawkins, Motion Designer",
  description: "Zach Hawkins is a freelance motion designer in Boise, Idaho: 2D, 3D and editing for launch films, product renders and titles.",
};

/** Freelance landing page: introduces Zach as a freelance motion designer. */
export default function Freelance() {
  return <Landing variant="freelance" />;
}
