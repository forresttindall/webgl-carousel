/**
 * Where the playing work card sits on screen. Shared by the work index (WebGL) and the reel section (DOM),
 * so the reel shrinks onto exactly the spot a work card occupies.
 */
export const CARD_ASPECT = 1.9;  // width / height (suits the wide project banners)
export const CARD_CORNER = 0.035; // corner radius as a share of the card height

/** Share of the viewport the card fills, and its vertical centre (0 top, 1 bottom). */
export function cardFrame(vw: number, vh: number) {
  const aspect = vw / vh;
  const fillW = aspect < 1 ? 0.96 : aspect < 1.4 ? 0.94 : 0.9;
  const fillH = aspect < 1 ? 0.56 : 0.64;
  const w = Math.min(fillW * vw, fillH * vh * CARD_ASPECT);
  const h = w / CARD_ASPECT;
  const cy = aspect < 1 ? 0.47 : 0.51; // the caption sits above the card, the queue peeks out below it
  return { w, h, cx: vw / 2, cy: cy * vh };
}
