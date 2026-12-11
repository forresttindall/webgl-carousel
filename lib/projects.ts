/** Work shown in the carousel, in play order. */
export type Project = { src: string; type: "Client" | "Concept"; client: string; project: string };

export const PROJECTS: Project[] = [
  { src: "/videos/zax/npdu.mp4",            type: "Client",  client: "PerceptView",          project: "NPDU Launch" },
  { src: "/videos/zax/quantix.mp4",         type: "Concept", client: "Quantix Microsystems", project: "Brand film" },
  { src: "/videos/zax/video-datasheet.mp4", type: "Client",  client: "PerceptView",          project: "Video Datasheet" },
  { src: "/videos/zax/tater-squares.mp4",   type: "Client",  client: "Simplot",              project: "Tater Squares" },
  { src: "/videos/zax/expedition-100.mp4",  type: "Concept", client: "NASA TV",              project: "Expedition 100: Mission to Mars" },
  { src: "/videos/zax/everlearn.mp4",       type: "Concept", client: "Everlearn.IO",         project: "Launch film" },
];

/** Full-bleed cards that stack over the carousel. */
export const CARDS = [
  { id: "lab", src: "/videos/zax/kinetic-typography.mp4" },
  { id: undefined, src: "/videos/zax/internal-concept.mp4" },
  { id: undefined, src: "/videos/zax/procedural-animation.mp4" },
];
