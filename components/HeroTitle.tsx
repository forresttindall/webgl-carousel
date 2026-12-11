"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { linesText, renderLines, type Line } from "./text";

// deterministic per-letter jitter, so server and client render the same markup
const rand = (i: number, salt: number) => (Math.imul(i + 1, 2654435761) ^ Math.imul(salt, 40503)) >>> 0;
const jitter = (i: number) => rand(i, 7) % 41; // ms of timing jitter
const height = (i: number) => (1.6 + (rand(i, 13) % 1000) / 1000 * 1.2).toFixed(2) + "em"; // varied drop heights

/** Hero H1: letters fall in one after another, squash on impact and bounce into place. */
export default function HeroTitle({ lines }: { lines: Line[] }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h = ref.current!;
    let alive = true, timer = 0;
    document.fonts.ready.then(() => { if (alive) timer = window.setTimeout(() => h.classList.add("drop"), 200); });
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  return (
    <h1 ref={ref} className="hero-title" aria-label={linesText(lines)}>
      {renderLines(lines, (c, i) => (
        <span
          className="hb"
          aria-hidden="true"
          key={i}
          style={{ "--i": i, "--j": jitter(i), "--h": height(i) } as CSSProperties}
        >
          {c}
        </span>
      ))}
    </h1>
  );
}
