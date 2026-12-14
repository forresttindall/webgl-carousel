"use client";

import { useEffect, useRef } from "react";

/**
 * Drives its parent section's --k from 0 to 1 as the section's top scrolls from the bottom of the screen to near
 * the top. The CSS turns --k into a smaller, tilted card that straightens and widens into place.
 */
export default function CardIn() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // keep our own handle: React clears ref.current before this effect is cleaned up on navigation
    const el = ref.current!, sec = el.parentElement!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      // the marker sits on the transform origin (top centre), so tilting and scaling never move it
      const top = el.getBoundingClientRect().top;
      const k = Math.min(1, Math.max(0, 1 - (top - innerHeight * 0.12) / (innerHeight * 0.85)));
      sec.style.setProperty("--k", k.toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); sec.style.removeProperty("--k"); };
  }, []);
  return <span className="card-in" ref={ref} aria-hidden="true" />;
}
