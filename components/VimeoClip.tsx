"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A short Vimeo clip that plays muted on a loop, like a GIF. It shows its still until it nears the screen, then loads
 * the player; once loaded it keeps playing (Vimeo pauses offscreen players on its own).
 */
export default function VimeoClip({ id, hash, poster, title }: { id: string; hash?: string; poster?: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // still only: the clip stays a picture
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "200px 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const src = `https://player.vimeo.com/video/${id}?${hash ? `h=${hash}&` : ""}background=1&autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&dnt=1`;
  return (
    <div className="vclip" ref={ref}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {poster && <img src={poster} alt="" loading="lazy" />}
      {near && <iframe src={src} title={title} allow="autoplay; picture-in-picture" tabIndex={-1} />}
    </div>
  );
}
