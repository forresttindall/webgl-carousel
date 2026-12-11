"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Muted, looping background video that only decodes while its container is on screen. */
export default function AutoVideo({ src, children }: { src?: string; children?: ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current!;
    v.muted = true; // React doesn't always reflect `muted` as an attribute, which autoplay needs
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v.parentElement ?? v);
    return () => io.disconnect();
  }, []);

  return (
    <video ref={ref} src={src} autoPlay muted loop playsInline preload="auto">
      {children}
    </video>
  );
}
