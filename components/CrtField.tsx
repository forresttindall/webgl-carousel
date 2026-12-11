"use client";

import { useEffect, useRef } from "react";

const CELL = 7; // CSS px per dot cell
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const RED = [255, 59, 47];

/** Low-res dithered dot-matrix field, upscaled with crisp pixels (CRT look). Runs ~20fps, only while on screen. */
export default function CrtField({ className = "", offset = 0 }: { className?: string; offset?: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!, cv = canvasRef.current!, ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0, rows = 0, img: ImageData | null = null, visible = false, last = 0, raf = 0;
    const t0 = performance.now() - offset * 37000;

    function size() {
      const r = wrap.getBoundingClientRect();
      cols = Math.ceil(r.width / CELL); rows = Math.ceil(r.height / CELL);
      cv.width = Math.max(1, cols * 2); cv.height = Math.max(1, rows * 2); // 2x2 per cell: 1 lit pixel + gap
      img = ctx.createImageData(cv.width, cv.height);
    }

    function draw(now: number) {
      if (!img) return;
      const t = (now - t0) / 1000, d = img.data, W = cv.width;
      d.fill(0);
      // two slow orbiting hot spots plus interfering waves
      const bx = cols * (0.5 + 0.32 * Math.sin(t * 0.17)), by = rows * (0.42 + 0.22 * Math.cos(t * 0.23));
      const cx = cols * (0.25 + 0.2 * Math.cos(t * 0.11)), cy = rows * (0.6 + 0.18 * Math.sin(t * 0.19));
      const rb = (cols * 0.28) ** 2, rc = (cols * 0.2) ** 2;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const w = 0.5 + 0.25 * Math.sin(x * 0.09 + t * 0.6) * Math.cos(y * 0.13 - t * 0.45)
                        + 0.25 * Math.sin((x + y) * 0.045 - t * 0.3);
          const b = Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / rb) * 0.85
                  + Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / rc) * 0.6;
          const v = Math.min(1, w * 0.55 + b * 0.75);
          const on = v > BAYER[(y & 3) * 4 + (x & 3)];
          const a = on ? 70 + 150 * v : 16; // unlit cells stay faintly visible
          const i = (y * 2 * W + x * 2) * 4;
          d[i] = RED[0]; d[i + 1] = RED[1]; d[i + 2] = RED[2]; d[i + 3] = a;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    function loop(now: number) {
      if (!visible) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 50) return; // ~20 fps, a little CRT-choppy on purpose
      last = now; draw(now);
    }

    const onResize = () => { size(); draw(performance.now()); };
    onResize();
    addEventListener("resize", onResize);
    let io: IntersectionObserver | null = null;
    if (!reduce) {
      io = new IntersectionObserver(([e]) => {
        const was = visible; visible = e.isIntersecting;
        if (visible && !was) raf = requestAnimationFrame(loop);
      });
      io.observe(wrap);
    }
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      io?.disconnect();
    };
  }, [offset]);

  return (
    <div className={`crt ${className}`.trim()} ref={wrapRef} aria-hidden="true">
      <canvas ref={canvasRef} />
      <div className="crt-scan" />
      <div className="crt-roll" />
    </div>
  );
}
