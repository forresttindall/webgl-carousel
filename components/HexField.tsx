"use client";

import { useEffect, useRef } from "react";

/*
 * Animated hex field: a dense honeycomb of small hexagons, like the old dot matrix, whose size and color follow
 * slow moving waves and hot spots. Color runs along a smooth gradient of brand colors instead of a dithered
 * on/off pattern: dark line greys for the quiet field, then deep red → brand red in the hot spots.
 */
const CELL = 11; // CSS px between hex centres
const LEVELS = 28; // color/size steps, pre-drawn as sprites
const STOPS: [number, string][] = [[0, "#141519"], [0.3, "#26282d"], [0.55, "#6e0a22"], [0.8, "#ff073a"], [1, "#ff4853"]];

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function ramp(v: number) {
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i], [p0, c0] = STOPS[i - 1];
    if (v <= p1) {
      const t = (v - p0) / (p1 - p0), a = hex(c0), b = hex(c1);
      return `rgb(${a.map((x, k) => Math.round(x + (b[k] - x) * t)).join(",")})`;
    }
  }
  return STOPS[STOPS.length - 1][1];
}
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function HexField({ className = "", offset = 0, fade = "down" }: { className?: string; offset?: number; fade?: "down" | "up" }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!, cv = canvasRef.current!, ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, visible = false, last = 0, raf = 0;
    let sprites: HTMLCanvasElement[] = [];
    const t0 = performance.now() - offset * 41000;
    const rowH = CELL * 0.866;

    function makeSprites() {
      const S = Math.ceil(CELL * dpr);
      sprites = Array.from({ length: LEVELS }, (_, l) => {
        const v = l / (LEVELS - 1), c = document.createElement("canvas"), g = c.getContext("2d")!;
        c.width = c.height = S;
        const r = (S / 2) * (0.38 + 0.58 * v); // hot hexes grow toward touching
        g.fillStyle = ramp(v);
        g.beginPath();
        for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; g[k ? "lineTo" : "moveTo"](S / 2 + r * Math.cos(a), S / 2 + r * Math.sin(a)); }
        g.fill();
        return c;
      });
    }

    function size() {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / rowH) + 1;
      makeSprites();
    }

    function draw(now: number) {
      const t = (now - t0) / 1000, S = sprites[0].width;
      ctx.fillStyle = "#0b0c0e"; ctx.fillRect(0, 0, cv.width, cv.height);
      const bx = cols * (0.5 + 0.32 * Math.sin(t * 0.17)), by = rows * (0.42 + 0.22 * Math.cos(t * 0.23));
      const cx = cols * (0.25 + 0.2 * Math.cos(t * 0.11)), cy = rows * (0.6 + 0.18 * Math.sin(t * 0.19));
      const rb = (cols * 0.26) ** 2, rc = (cols * 0.18) ** 2;
      for (let y = 0; y < rows; y++) {
        const e = fade === "down" ? 1 - smooth(0.3, 1, y / rows) : smooth(0, 0.7, y / rows);
        const py = y * rowH * dpr - S / 2;
        for (let x = 0; x < cols; x++) {
          const w = 0.5 + 0.25 * Math.sin(x * 0.09 + t * 0.6) * Math.cos(y * 0.13 - t * 0.45) + 0.25 * Math.sin((x + y) * 0.045 - t * 0.3);
          const b = Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / rb) * 0.85 + Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / rc) * 0.6;
          const v = Math.min(1, Math.max(0, (w * 0.3 + b * 0.85) * e));
          const px = (x + (y & 1) * 0.5) * CELL * dpr - S / 2;
          ctx.drawImage(sprites[Math.round(v * (LEVELS - 1))], px, py);
        }
      }
    }

    function loop(now: number) {
      if (!visible) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 50) return; // ~20 fps, a slow field
      last = now; draw(now);
    }

    const onResize = () => { size(); draw(performance.now()); };
    onResize();
    addEventListener("resize", onResize);
    let io: IntersectionObserver | null = null;
    if (!reduce) {
      io = new IntersectionObserver(([en]) => {
        const was = visible; visible = en.isIntersecting;
        if (visible && !was) raf = requestAnimationFrame(loop);
      });
      io.observe(wrap);
    }
    return () => { visible = false; cancelAnimationFrame(raf); removeEventListener("resize", onResize); io?.disconnect(); };
  }, [offset, fade]);

  return <div className={`hexfield ${className}`.trim()} ref={wrapRef} aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
