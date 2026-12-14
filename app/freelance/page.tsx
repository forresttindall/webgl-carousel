import JsonLd from "@/components/JsonLd";
import { PERSON_ID, pageMeta, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = pageMeta({
  title: "Zach Hawkins | Freelance Motion Designer: 2D, 3D, and Editing",
  absoluteTitle: true,
  description: "Zach Hawkins is a freelance motion designer in Boise, Idaho: 2D, 3D and editing for studios and agencies, from launch films to product renders and titles.",
  path: "/freelance",
});

const PROFILE_LD = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/freelance`,
  mainEntity: { "@id": PERSON_ID },
};

/** Freelance landing page: introduces Zach as a freelance motion designer. */
export default function Freelance() {
  return (
    <>
      <JsonLd data={PROFILE_LD} />
      <Landing variant="freelance" />
    </>
  );
}
