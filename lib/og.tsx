import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "node_modules/geist/dist/fonts", file));

/**
 * The share card used for every page: black field, red rule, Zax mark, a big uppercase title in Geist
 * and a mono kicker line, matching the site's type.
 */
export async function renderOg({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  const [sans, mono] = await Promise.all([font("geist-sans/Geist-Regular.ttf"), font("geist-mono/GeistMono-Regular.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "64px 72px", background: "#0b0b0c", color: "#f3f1ec", fontFamily: "Geist",
          backgroundImage: "radial-gradient(circle at 78% 30%, rgba(255,7,58,.28), rgba(11,11,12,0) 55%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="44" height="44" viewBox="0 0 311 305" fill="#f3f1ec">
              <polygon points="289.49 286.86 21.57 286.86 107.9 152.84 82.69 117.22 130.29 117.22 155.5 152.82 92.12 251.18 266.94 251.18 289.49 286.86" />
              <polygon points="21.57 18.94 289.49 18.94 203.16 152.96 228.37 188.58 180.77 188.58 155.57 152.98 218.94 54.62 44.12 54.62 21.57 18.94" />
            </svg>
            <span style={{ fontFamily: "Geist Mono", fontSize: 24, letterSpacing: 4 }}>ZAX LABS</span>
          </div>
          <span style={{ fontFamily: "Geist Mono", fontSize: 20, letterSpacing: 3, color: "rgba(243,241,236,.55)" }}>BOISE, IDAHO</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: "Geist Mono", fontSize: 22, letterSpacing: 4, color: "#ff073a", marginBottom: 22 }}>{kicker.toUpperCase()}</span>
          <span style={{ fontSize: title.length > 28 ? 84 : 104, lineHeight: 0.92, letterSpacing: -3, textTransform: "uppercase", maxWidth: 1000 }}>{title}</span>
          {sub && <span style={{ fontSize: 28, lineHeight: 1.3, color: "rgba(243,241,236,.72)", marginTop: 28, maxWidth: 900 }}>{sub}</span>}
        </div>
        <div style={{ display: "flex", height: 2, background: "#ff073a", width: 120 }} />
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
