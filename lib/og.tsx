import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "node_modules/geist/dist/fonts", file));
/** Stills for the cards, taken from the hero films (lib/og-frames/<name>.jpg). */
const frame = async (name: string) =>
  `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "lib/og-frames", `${name}.jpg`))).toString("base64")}`;

/**
 * The share card: a frame from Zach's work fills the right, fading to black under the type on the left. The title is
 * the page's own hero headline, as lines, the second set in like the site's hero; then a mono line of what's made.
 */
export async function renderOg({ kicker, lines, sub, image, focus = 0.5, light = false }: {
  kicker: string;
  lines: string[];
  sub?: string;
  image: string;   // a file in lib/og-frames, without .jpg
  focus?: number;  // where the subject sits across the frame, 0–1: it's moved to the card's right, clear of the type
  light?: boolean; // the frame is a white-backed render: darken it more so it still sits back
}) {
  const [sans, mono, still] = await Promise.all([
    font("geist-sans/Geist-Regular.ttf"), font("geist-mono/GeistMono-Regular.ttf"), frame(image),
  ]);
  const longest = Math.max(...lines.map((l) => l.length));
  const size = longest > 16 ? 84 : longest > 12 ? 100 : 112;
  // the frame keeps its 16:9 shape at the card's height, slid so its subject lands at x = 940
  // (never so far left that a gap opens on the right edge; anything past the right edge is cropped)
  const W = 1120, left = Math.max(1200 - W, Math.round(940 - focus * W));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: "#0b0b0c", color: "#f3f1ec", fontFamily: "Geist" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={still} width={W} height={630} style={{ position: "absolute", top: 0, left, width: W, height: 630 }} />
        {/* the fade: black under the type on the left, clearing toward the subject; and a floor under the bottom line */}
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex",
                      backgroundImage: `linear-gradient(90deg, #0b0b0c 0%, #0b0b0c 38%, rgba(11,11,12,${light ? 0.88 : 0.8}) 56%, rgba(11,11,12,${light ? 0.55 : 0.15}) 84%, rgba(11,11,12,${light ? 0.45 : 0.05}) 100%)` }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex",
                      backgroundImage: "linear-gradient(0deg, rgba(11,11,12,.95) 0%, rgba(11,11,12,0) 42%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "60px 72px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <svg width="42" height="42" viewBox="0 0 311 305" fill="#f3f1ec">
                <polygon points="289.49 286.86 21.57 286.86 107.9 152.84 82.69 117.22 130.29 117.22 155.5 152.82 92.12 251.18 266.94 251.18 289.49 286.86" />
                <polygon points="21.57 18.94 289.49 18.94 203.16 152.96 228.37 188.58 180.77 188.58 155.57 152.98 218.94 54.62 44.12 54.62 21.57 18.94" />
              </svg>
              <span style={{ fontFamily: "Geist Mono", fontSize: 22, letterSpacing: 4 }}>ZAX LABS</span>
            </div>
            <span style={{ fontFamily: "Geist Mono", fontSize: 18, letterSpacing: 3, color: "rgba(243,241,236,.7)" }}>BOISE, IDAHO</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Geist Mono", fontSize: 20, letterSpacing: 4, color: "#ff073a", marginBottom: 24 }}>
              <span style={{ width: 12, height: 12, background: "#ff073a" }} />
              {kicker.toUpperCase()}
            </span>
            {lines.map((l, i) => (
              <span key={i} style={{ fontSize: size, lineHeight: 0.9, letterSpacing: -4, textTransform: "uppercase", paddingLeft: i % 2 ? size * 1.1 : 0 }}>{l}</span>
            ))}
            {sub && (
              <span style={{ display: "flex", marginTop: 30, paddingTop: 18, borderTop: "1px solid rgba(243,241,236,.25)", maxWidth: 900,
                             fontFamily: "Geist Mono", fontSize: 18, letterSpacing: 2.5, color: "rgba(243,241,236,.78)", textTransform: "uppercase" }}>{sub}</span>
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist", data: sans, weight: 400, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
