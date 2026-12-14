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
      const start = innerHeight * 0.97; // flat-out small and tilted while the top is down here
      // fully straight once the top is 12% down the screen, or at the bottom of the page if a short last
      // section can never scroll that high (its top only gets as far as where it sits when scrolled to the end).
      // Use the body's layout height: scrollHeight also counts the tilted card poking out, which would feed back.
      const topAtEnd = top + scrollY - (document.body.offsetHeight - innerHeight);
      const end = Math.min(start - 1, Math.max(innerHeight * 0.12, topAtEnd));
      const raw = (start - top) / (start - end);
      const k = raw > 0.995 ? 1 : Math.max(0, raw); // snap the last sub-pixel so it lands perfectly straight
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
