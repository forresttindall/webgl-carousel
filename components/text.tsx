import type { ReactNode } from "react";

/** A run of title text; `{ em }` marks a word that gets the highlight block. */
export type Seg = string | { em: string };
export type Line = { segs: Seg[]; indent?: boolean; right?: boolean };

/**
 * Split text into one element per character. Spaces stay plain text so lines can still wrap, and each word's
 * letters sit in one unbreakable span, so a long title wraps between words, never inside one.
 * `counter` carries the running character index across calls, so a whole title shares one sequence.
 */
export function splitChars(
  text: string,
  counter: { i: number },
  make: (c: string, i: number) => ReactNode,
): ReactNode[] {
  return text.split(/([ \n]+)/).map((w, wi) =>
    !w || /^[ \n]+$/.test(w) ? w : <span className="w" key={`w${wi}`}>{Array.from(w).map((c) => make(c, counter.i++))}</span>,
  );
}

/** Render title lines, splitting every character with `make` and wrapping `{ em }` runs in <em>. */
export function renderLines(
  lines: Line[],
  make: (c: string, i: number) => ReactNode,
  lineClass = (l: Line) => ["ln", l.indent && "indent", l.right && "r"].filter(Boolean).join(" "),
): ReactNode[] {
  const counter = { i: 0 };
  return lines.map((l, li) => (
    <span className={lineClass(l)} key={li}>
      {l.segs.map((s, si) =>
        typeof s === "string" ? (
          splitChars(s, counter, make)
        ) : (
          <em key={si}>{splitChars(s.em, counter, make)}</em>
        ),
      )}
    </span>
  ));
}

/** Plain-text version of the lines, for aria-label. */
export const linesText = (lines: Line[]) =>
  lines
    .map((l) => l.segs.map((s) => (typeof s === "string" ? s : s.em)).join(""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

/** Split-flap letters: each glyph has a red copy below it that rolls up on hover. */
export function SplitFlap({ text, rise = false }: { text: string; rise?: boolean }) {
  const counter = { i: 0 };
  const segs: Seg[] = [];
  // "Start a *project*" style emphasis: wrap *word* in <em>
  text.split(/(\*[^*]+\*)/).forEach((p) => p && segs.push(p.startsWith("*") ? { em: p.slice(1, -1) } : p));
  const make = (c: string, i: number) => {
    const glyph = (
      <i data-c={c}>{c}</i>
    );
    return (
      <span className="fl" key={i} style={{ "--i": i } as React.CSSProperties}>
        {rise ? <b>{glyph}</b> : glyph}
      </span>
    );
  };
  return (
    <>
      {segs.map((s, si) =>
        typeof s === "string" ? splitChars(s, counter, make) : <em key={si}>{splitChars(s.em, counter, make)}</em>,
      )}
    </>
  );
}
