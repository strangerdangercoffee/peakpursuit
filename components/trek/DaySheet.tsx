"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Trek } from "@/data/treks/types";
import { useUnits } from "@/lib/units";

/**
 * Phones only: one itinerary day in a panel that slides up from the bottom of the screen.
 * The route map stays visible above it (ItineraryExplorer scrolls it into place), so each
 * day can be read alongside the map. There's no dimmed backdrop, so the map and its pins
 * stay usable while the panel is open. Swipe sideways or use the buttons to change day;
 * drag the top of the panel down, tap ×, or press Escape to close.
 */
export default function DaySheet({
  trek: t,
  day,
  open,
  bookHref,
  onGo,
  onClose,
}: {
  trek: Trek;
  /** The day shown (kept while the panel animates closed). */
  day: number;
  open: boolean;
  bookHref: string;
  onGo: (day: number) => void;
  onClose: () => void;
}) {
  const { alt, text } = useUnits();
  const sheet = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const dragRef = useRef(0);
  const start = useRef<{ x: number; y: number; fromTop: boolean; axis: "x" | "y" | null } | null>(null);

  const days = t.itinerary;
  const i = Math.max(0, days.findIndex((d) => d.day === day));
  const d = days[i];
  const prev = days[i - 1];
  const next = days[i + 1];

  // While closed the panel is off screen: keep it out of the tab order and screen readers.
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    if (open) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [open]);

  // Focus the panel's heading when it opens or the day changes, and start the text at the top.
  useEffect(() => {
    if (!open) return;
    body.current?.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [open, day]);

  // Escape closes; arrow keys change day.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && next) onGo(next.day);
      else if (e.key === "ArrowLeft" && prev) onGo(prev.day);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, next, prev, onGo, onClose]);

  // Touch gestures: drag down from the top of the panel to close; swipe sideways to change day.
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") return;
    const target = e.target as HTMLElement;
    if (target.closest("a,button")) return;
    const fromTop = !!target.closest(".ds-grab, .ds-head");
    start.current = { x: e.clientX, y: e.clientY, fromTop, axis: null };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis && Math.hypot(dx, dy) > 10) s.axis = Math.abs(dx) > Math.abs(dy) * 1.4 ? "x" : "y";
    if (s.axis === "y" && s.fromTop) {
      dragRef.current = Math.max(0, dy);
      setDrag(dragRef.current);
    }
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (s.axis === "y" && s.fromTop) {
      if (dragRef.current > 90) onClose();
      dragRef.current = 0;
      setDrag(0);
    } else if (s.axis === "x" && Math.abs(dx) > 60) {
      if (dx < 0 && next) onGo(next.day);
      if (dx > 0 && prev) onGo(prev.day);
    }
  };

  if (!d) return null;

  const facts: [string, string][] = [["Activity", d.duration]];
  if (d.distanceKm && d.distanceKm.toLowerCase() !== "none") facts.push(["Distance", text(d.distanceKm)]);
  if (typeof d.sleepAlt === "number") {
    let change = "";
    if (prev && typeof prev.sleepAlt === "number") {
      const diff = d.sleepAlt - prev.sleepAlt;
      change = diff === 0 ? "same as last night" : `${diff > 0 ? "up" : "down"} ${alt(Math.abs(diff))}`;
    }
    facts.push(["Sleep at", alt(d.sleepAlt) + (change ? ` (${change})` : "")]);
  }
  facts.push(["Meals", d.meals], ["Stay", d.stay]);

  return (
    <>
      <div
        ref={sheet}
        id="day-sheet"
        className={`ds${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="day-sheet-title"
        style={drag ? { transform: `translateY(${drag}px)`, transition: "none" } : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          start.current = null;
          dragRef.current = 0;
          setDrag(0);
        }}
      >
        <div className="ds-grab" aria-hidden="true" />
        <div className="ds-head">
          <div className="ds-head-text">
            <p className="ds-count">
              Day {d.day} of {days.length}
            </p>
            <h3 className="ds-title" id="day-sheet-title" ref={heading} tabIndex={-1}>
              {text(d.title)}
            </h3>
          </div>
          <button type="button" className="ds-close" onClick={onClose} aria-label="Close day details">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="ds-progress" aria-hidden="true">
          <span style={{ width: `${((i + 1) / days.length) * 100}%` }} />
        </div>

        <div className="ds-body" ref={body}>
          <dl className="ds-facts">
            {facts.map(([k, v], n) => (
              <div key={k} className={n === facts.length - 1 && facts.length % 2 === 1 ? "ds-wide" : undefined}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="ds-desc">{text(d.description)}</p>
        </div>

        <div className="ds-foot">
          {prev ? (
            <button type="button" className="ds-btn ds-prev" onClick={() => onGo(prev.day)}>
              ‹ Day {prev.day}
            </button>
          ) : (
            <span className="ds-btn-spacer" />
          )}
          {next ? (
            <button type="button" className="ds-btn ds-next" onClick={() => onGo(next.day)}>
              Day {next.day} ›
            </button>
          ) : (
            <Link href={bookHref} className="ds-btn ds-next">
              Book this trek
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
