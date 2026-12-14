"use client";

import { useEffect, useRef, useState } from "react";

const WORD = "Experiments";

/**
 * The experiments' title: a band on black above the first loop. No static heading: the letters rise in as it
 * scrolls into view and lift away as it scrolls out.
 */
export default function LabTitle({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"pre" | "in" | "post">("pre");

  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = innerHeight, r = el.getBoundingClientRect(), mid = r.top + r.height / 2;
      setState(mid > vh * 0.88 ? "pre" : mid > vh * 0.1 ? "in" : "post");
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);

  return (
    <div className={`lab-flag ${state}`} ref={ref} aria-hidden="true">
      <div className="lab-flag-in">
        <p className="lab-flag-k">From the lab · {String(count).padStart(2, "0")} experiments</p>
        <p className="lab-flag-t">
          {WORD.split("").map((ch, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}><b>{ch}</b></span>)}
        </p>
        <p className="lab-flag-k">New techniques and ideas, tested without a brief</p>
      </div>
    </div>
  );
}
