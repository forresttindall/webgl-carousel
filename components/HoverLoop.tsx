"use client";

import { useRef } from "react";

/**
 * A card's still, with its muted loop playing over it while the card is hovered or focused.
 * Put it inside the card's link: it listens on the link, so the whole card wakes it.
 */
export default function HoverLoop({ poster, video }: { poster: string; video?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const play = () => { const v = ref.current; if (v) { v.muted = true; v.play().catch(() => {}); } };
  const stop = () => { const v = ref.current; if (v) v.pause(); };
  return (
    <span className="hl" ref={(el) => {
      const a = el?.closest("a");
      if (!a || !video || a.dataset.hl) return;
      a.dataset.hl = "1";
      a.addEventListener("mouseenter", play); a.addEventListener("focus", play);
      a.addEventListener("mouseleave", stop); a.addEventListener("blur", stop);
    }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" loading="lazy" />
      {video && <video ref={ref} src={video} muted loop playsInline preload="none" aria-hidden="true" />}
    </span>
  );
}
