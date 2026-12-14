/** Fixed site copy shared by several components. Projects, experiments and case studies live in /content. */

/** What the studio makes: the hero rotator and the About marquee. */
export const DELIVERABLES = ["Product Launches", "Reels", "Titles", "Logo Animation", "Infographics", "Brand Films", "Product Renders"];

/** The demo reel (on Vimeo): opens the work index, full screen first, then as the front card. */
export const REEL = {
  vimeo: "966176989",
  // a still for the card while it sits in the stack (Vimeo's thumbnail, served with CORS so WebGL can use it)
  poster: "https://i.vimeocdn.com/video/1887987072-99048b5de9b42d3884b99c7caa8ded3437636d790918a81e300e5faf988600d4-d_1280?region=us",
  aspect: 16 / 9,
  title: "Demo Reel",
  note: "2025 Selected Work",
  href: "/projects/2025", // its page: the brief, credits and the full 2025 cut
};
