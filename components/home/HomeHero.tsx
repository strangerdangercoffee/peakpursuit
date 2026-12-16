"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { Stars } from "@/components/Icon";

/** Homepage hero: looping trail video (with pause), logo, tagline and the two main actions. */
export default function HomeHero({ rating }: { rating: { score: string; count: number } }) {
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => setLoaded(true), []);

  const toggle = () => {
    const v = video.current;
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
    <section className="hero" id="hero">
      <div className={`hero-bg${loaded ? " loaded" : ""}`} />
      <video
        ref={video}
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/images/hero-trek-poster.jpg"
        aria-hidden="true"
      >
        <source src="/images/hero-trek.webm" type="video/webm" />
        <source src="/images/hero-trek.mp4" type="video/mp4" />
      </video>
      <div className="hero-overlay" />
      <button
        type="button"
        className="hero-video-toggle"
        onClick={toggle}
        aria-label={paused ? "Play background video" : "Pause background video"}
      >
        {paused ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        )}
      </button>

      <div className="hero-content">
        <h1 className="hero-logo">
          <Logo variant="signature" tone="light" size="clamp(3.5rem, 9vw, 7rem)" />
        </h1>
        <p className="hero-subtitle">We&apos;ve got your back, all the way up.</p>
        <p className="hero-tagline">
          Private and small-group treks in the Himalaya, planned around you. We handle the
          details, so you can enjoy the view.
        </p>
        <div className="hero-buttons">
          <Link href="/treks" className="btn btn-primary btn-lg">Explore treks</Link>
          <a href="#find" className="btn btn-secondary btn-lg">Find your trek</a>
        </div>
        <a href="#reviews" className="hero-rating">
          <Stars count={Math.round(Number(rating.score))} />
          <span>
            <strong>{rating.score}</strong> on Google from {rating.count} reviews
          </span>
        </a>
      </div>
    </section>
  );
}
