"use client";

import { useState } from "react";

const params = "dnt=1&title=0&byline=0&portrait=0";

/** A Vimeo film behind its poster: nothing loads from Vimeo until the play button is pressed. */
export default function VimeoPlayer({ id, hash, poster, title, label = "Watch the launch film" }: {
  id: string;
  hash?: string; // the private-link key, for unlisted videos
  poster: string;
  title: string;
  label?: string;
}) {
  const [on, setOn] = useState(false);
  return (
    <div className="vp">
      {on ? (
        <iframe src={`https://player.vimeo.com/video/${id}?${hash ? `h=${hash}&` : ""}autoplay=1&${params}`} title={title}
                allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" className="vp-poster" onClick={() => setOn(true)} aria-label={`Play ${title}`}>
          <img src={poster} alt="" loading="lazy" />
          <span className="reel-btn vp-btn"><span aria-hidden="true">▶</span> {label}</span>
        </button>
      )}
    </div>
  );
}
