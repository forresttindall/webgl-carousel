"use client";

import { useState } from "react";

/** A Vimeo film behind its poster: nothing loads from Vimeo until the play button is pressed. */
export default function VimeoPlayer({ id, poster, title }: { id: string; poster: string; title: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="vp">
      {on ? (
        <iframe src={`https://player.vimeo.com/video/${id}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`} title={title}
                allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" className="vp-poster" onClick={() => setOn(true)} aria-label={`Play ${title}`}>
          <img src={poster} alt="" loading="lazy" />
          <span className="reel-btn vp-btn"><span aria-hidden="true">▶</span> Watch the launch film</span>
        </button>
      )}
    </div>
  );
}
