"use client";

/** Ask the reel (components/Carousel.tsx) to play from the start with sound. */
export const REEL_SOUND_EVENT = "reel:sound";

/**
 * "Watch the reel": scrolls to the reel at the top of the work index and turns its sound on.
 * The reel plays in the page; nothing opens over it.
 */
export default function ReelButton({ label = "Watch the reel" }: { label?: string }) {
  const go = () => {
    const pin = document.querySelector<HTMLElement>(".work-pin");
    if (pin) scrollTo({ top: pin.getBoundingClientRect().top + scrollY, behavior: "smooth" });
    dispatchEvent(new CustomEvent(REEL_SOUND_EVENT, { detail: { restart: true } }));
  };
  return (
    <button type="button" className="reel-btn" onClick={go}>
      {label}
      <b aria-hidden="true"><span>&#8600;</span></b>
    </button>
  );
}
