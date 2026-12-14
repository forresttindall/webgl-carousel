"use client";

import { useEffect, useRef } from "react";

/** One file, or a list to pick from by media query (first match wins; leave the last one's media off as the default). */
type Src = string | { media?: string; src: string }[];

/**
 * Muted, looping background video. Nothing downloads at page load: it starts buffering when it's about a screen away,
 * plays while its container is on screen and pauses when it leaves. Given a list, it loads only the one file that
 * suits the screen (a <video>'s own <source media> can't be relied on to skip the others).
 */
export default function AutoVideo({ src }: { src: Src }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current!;
    v.muted = true; // React doesn't always reflect `muted` as an attribute, which autoplay needs
    if (typeof src !== "string") v.src = (src.find((s) => !s.media || matchMedia(s.media).matches) ?? src[src.length - 1]).src;
    const box = v.parentElement ?? v;
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = "auto"; near.disconnect(); }
    }, { rootMargin: "100% 0px" });
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    near.observe(box);
    io.observe(box);
    return () => { near.disconnect(); io.disconnect(); };
    // the source never changes for a mounted video
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <video ref={ref} src={typeof src === "string" ? src : undefined} muted loop playsInline preload="none" aria-hidden="true" />;
}
