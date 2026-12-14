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
    // Scramble glyphs per character: only ones that fit the slot, so wide glyphs (W, %, &)
    // don't spill over their neighbours. Narrow slots (I, ', .) fall back to the narrowest few, squeezed to fit.
    let slots: number[] = [];
    let pools: { g: string; sx: number }[][] = [];
    const measureGlyphs = () => {
      const probe = document.createElement("span");
      probe.className = "ch";
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;width:auto";
      h.appendChild(probe);
      const widths = Array.from(GLYPHS).map((g) => { probe.textContent = g; return { g, w: probe.getBoundingClientRect().width }; });
      probe.remove();
      return widths.sort((a, b) => a.w - b.w);
    };
    const buildPools = () => {
      const glyphs = measureGlyphs();
      pools = slots.map((slot) => {
        const fit = glyphs.filter((x) => x.w <= slot * 1.04);
        const pick = fit.length >= 4 ? fit : glyphs.slice(0, 4);
        return pick.map((x) => ({ g: x.g, sx: x.w > slot ? slot / x.w : 1 }));
      });
    };
    // lock each glyph's width to its final character so scrambling doesn't shove the line around
    const lock = () => {
      chars.forEach((s) => { s.style.width = ""; });
      slots = chars.map((s) => s.getBoundingClientRect().width);
      chars.forEach((s, k) => { s.style.width = slots[k] + "px"; });
      buildPools();
    };
    let started = false, finished = false;
    // widths are only held while the glyphs scramble; once settled the title lays out on its own again
    const onResize = () => { if (finished) return; chars.forEach((s) => (s.style.width = "")); requestAnimationFrame(() => alive && !finished && lock()); };
    // fonts.ready can resolve before the title's web font has even been requested, which would lock every slot to the
    // fallback font's widths (and pile the letters up when the real font swaps in), so ask for the title's own font
    const cs = getComputedStyle(h);
    const fontReady = Promise.all([document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`), document.fonts.ready]).catch(() => {});
    fontReady.then(() => alive && !finished && lock());
    addEventListener("resize", onResize);
    // a font that still lands mid-animation changes every width: measure again
    document.fonts.addEventListener("loadingdone", onResize);

    const start = () => {
      if (started || !alive) return;
      started = true;
      if (!pools.length) lock();
      const t0 = performance.now();
      const tick = (now: number) => {
        let done = true;
        chars.forEach((s, k) => {
          const t = now - t0 - k * STEP;
          if (t < 0) { done = false; return; }
          if (t < DUR) {
            done = false;
            s.classList.remove("wait"); s.classList.add("scr");
            if (Math.random() < 0.55) {
              const pool = pools[k], pick = pool[(Math.random() * pool.length) | 0];
              s.textContent = pick.g;
              s.style.transform = pick.sx < 1 ? `scaleX(${pick.sx})` : "";
            }
          } else if (s.classList.contains("scr") || s.classList.contains("wait")) {
            s.classList.remove("scr", "wait"); s.textContent = s.dataset.c!; s.style.transform = "";
            const em = s.closest("em"); if (em && Array.from(em.querySelectorAll(".ch")).pop() === s) em.classList.add("lit"); // letters sit in word spans
          }
        });
        if (!done && alive) raf = requestAnimationFrame(tick);
        else if (done) { finished = true; chars.forEach((s) => { s.style.width = ""; }); }
      };
      raf = requestAnimationFrame(tick);
    };

    let io: IntersectionObserver | null = null;
    if (trigger === "load") {
      fontReady.then(() => { if (alive) timer = window.setTimeout(start, 200); });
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
      document.fonts.removeEventListener("loadingdone", onResize);
      io?.disconnect();
      // put the title back in its waiting state so a remount can play it again
      chars.forEach((s) => { s.textContent = s.dataset.c!; s.style.transform = ""; s.style.width = ""; s.classList.remove("scr"); s.classList.add("wait"); });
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
