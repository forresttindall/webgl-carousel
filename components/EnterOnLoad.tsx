"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Wrapper that adds `.ready` one frame after mount, which runs the staggered [data-in] entrance. */
export default function EnterOnLoad({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => ref.current?.classList.add("ready"));
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
