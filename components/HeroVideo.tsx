"use client";

import "./hero-video.css";
import { useRef, useState } from "react";

/**
 * Looping, muted background video for a page hero, with a pause button.
 * The poster shows while it loads, and in place of the video when the visitor prefers reduced motion.
 * Put it inside a positioned hero (position: relative; overflow: hidden).
 */
export default function HeroVideo({ src, poster, position = "center" }: { src: string; poster: string; position?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };
  return (
    <>
      <div className="hv-poster" style={{ backgroundImage: `url('${poster}')`, backgroundPosition: position }} aria-hidden="true" />
      <video ref={ref} className="hv-video" style={{ objectPosition: position }} autoPlay muted loop playsInline preload="metadata" poster={poster} aria-hidden="true">
        <source src={`${src}.webm`} type="video/webm" />
        <source src={`${src}.mp4`} type="video/mp4" />
      </video>
      <button type="button" className="hv-toggle" onClick={toggle} aria-label={paused ? "Play background video" : "Pause background video"}>
        {paused ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        )}
      </button>
    </>
  );
}
