"use client";

import "./trek-gallery.css";
import { UnitText } from "@/lib/units";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TrekPhoto } from "@/data/treks/extras";

/** Tiles shown in the desktop grid; the last one opens the viewer to see the rest. */
const GRID_MAX = 9;

/** Photo grid (swipeable row on phones) with a full-screen viewer. */
export default function TrekGallery({ photos }: { photos: TrekPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const show = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(i);
  };
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus?.();
  }, []);
  const step = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open == null) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  if (!photos.length) return null;
  const cur = open != null ? photos[open] : null;
  const hasMore = photos.length > GRID_MAX;

  return (
    <>
      <div className="tg-grid">
        {photos.map((p, i) => {
          const isMore = hasMore && i === GRID_MAX - 1;
          const cls = `tg-item${i === 0 ? " tg-item-lead" : ""}${i >= GRID_MAX ? " tg-item-extra" : ""}${isMore ? " tg-item-more" : ""}`;
          return (
            <button type="button" key={p.src} className={cls} onClick={() => show(i)} aria-label={isMore ? `See all ${photos.length} photos` : `Open photo: ${p.caption || p.alt}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} loading="lazy" decoding="async" style={p.position ? { objectPosition: p.position } : undefined} />
              {p.caption && <span className="tg-cap"><UnitText text={p.caption} /></span>}
              {isMore && <span className="tg-more" aria-hidden="true">See all {photos.length} photos</span>}
            </button>
          );
        })}
      </div>

      {cur && (
        <div
          className="tg-viewer"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <button type="button" className="tg-close" onClick={close} ref={closeRef} aria-label="Close photo viewer">×</button>
          <button type="button" className="tg-nav tg-prev" onClick={() => step(-1)} aria-label="Previous photo">‹</button>
          <figure className="tg-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cur.src} alt={cur.alt} />
            <figcaption>
              {cur.caption && <span><UnitText text={cur.caption} /></span>}
              <span className="tg-count">{(open ?? 0) + 1} / {photos.length}</span>
            </figcaption>
          </figure>
          <button type="button" className="tg-nav tg-next" onClick={() => step(1)} aria-label="Next photo">›</button>
        </div>
      )}
    </>
  );
}
