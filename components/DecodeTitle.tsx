"use client";

import { useEffect, useRef } from "react";
import { linesText, renderLines, type Line } from "./text";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*/<>[]+=";
const STEP = 24, DUR = 420;

/**
 * Glyph decode: each character cycles through random glyphs, then resolves;
 * the <em> highlight blocks wipe in once their last letter lands.
 * trigger "load" runs shortly after fonts are ready; "reveal" waits until the title scrolls into view.
 */
export default function DecodeTitle({
  as: Tag = "h2",
  className,
  lines,
  trigger,
}: {
  as?: "h1" | "h2";
  className: string;
  lines: Line[];
  trigger: "load" | "reveal";
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h = ref.current!;
    const chars = Array.from(h.querySelectorAll<HTMLElement>(".ch"));
    const ems = Array.from(h.querySelectorAll("em"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      chars.forEach((s) => s.classList.remove("wait"));
      ems.forEach((e) => e.classList.add("lit"));
      return;
    }

    let alive = true, raf = 0, timer = 0;
    // lock each glyph's width to its final character so scrambling doesn't shove the line around
    const lock = () => chars.forEach((s) => { s.style.width = ""; s.style.width = s.getBoundingClientRect().width + "px"; });
    const onResize = () => { chars.forEach((s) => (s.style.width = "")); requestAnimationFrame(lock); };
    document.fonts.ready.then(() => alive && lock());
    addEventListener("resize", onResize);

    let started = false;
    const start = () => {
      if (started || !alive) return;
      started = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        let done = true;
        chars.forEach((s, k) => {
          const t = now - t0 - k * STEP;
          if (t < 0) { done = false; return; }
          if (t < DUR) {
            done = false;
            s.classList.remove("wait"); s.classList.add("scr");
            if (Math.random() < 0.55) s.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          } else if (s.classList.contains("scr") || s.classList.contains("wait")) {
            s.classList.remove("scr", "wait"); s.textContent = s.dataset.c!;
            const em = s.closest("em"); if (em && em.lastElementChild === s) em.classList.add("lit");
          }
        });
        if (!done && alive) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    let io: IntersectionObserver | null = null;
    if (trigger === "load") {
      document.fonts.ready.then(() => { if (alive) timer = window.setTimeout(start, 200); });
    } else {
      io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { h.classList.add("in"); io!.disconnect(); start(); }
      }), { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
      io.observe(h);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf); clearTimeout(timer);
      removeEventListener("resize", onResize);
      io?.disconnect();
      // put the title back in its waiting state so a remount can play it again
      chars.forEach((s) => { s.textContent = s.dataset.c!; s.classList.remove("scr"); s.classList.add("wait"); });
      ems.forEach((e) => e.classList.remove("lit"));
    };
  }, [trigger]);

  return (
    <Tag ref={ref} className={`${className} decode`} aria-label={linesText(lines)}>
      {renderLines(lines, (c, i) => (
        <span className="ch wait" data-c={c} aria-hidden="true" key={i}>{c}</span>
      ))}
    </Tag>
  );
}
