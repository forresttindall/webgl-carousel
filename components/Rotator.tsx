"use client";

import { useEffect, useState } from "react";

/** Cycles through words, each one rolling up into place. Screen readers get the whole list at once. */
export default function Rotator({ words, every = 1700 }: { words: string[]; every?: number }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), every);
    return () => clearInterval(t);
  }, [words.length, every]);

  return (
    <span className="rot">
      <span className="sr-only">{words.join(", ")}</span>
      <span className="rot-w" key={i} aria-hidden="true">{words[i]}</span>
    </span>
  );
}
