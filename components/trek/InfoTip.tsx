"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * A short explanation that opens on tap, click or keyboard.
 * - With `text`, the words themselves are the button (dotted underline + small (i)),
 *   so the icon always sits right after the label and the whole phrase is tappable.
 * - Without `text`, it's a bare (i) button and `label` is its accessible name.
 * The popover opens below and is nudged sideways to stay on screen.
 */
export default function InfoTip({ label, text, children }: { label: string; text?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ left: number; arrow: number } | null>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Centre the popover under the trigger, then keep it 12px inside the viewport.
  useLayoutEffect(() => {
    if (!open || !ref.current || !popRef.current) return;
    const place = () => {
      const anchor = ref.current!.getBoundingClientRect();
      const popW = popRef.current!.offsetWidth;
      const vw = document.documentElement.clientWidth;
      const centre = anchor.left + anchor.width / 2;
      const pageLeft = Math.min(Math.max(centre - popW / 2, 12), vw - 12 - popW);
      setPos({ left: pageLeft - anchor.left, arrow: centre - pageLeft });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  const icon = (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" className="infotip-icon">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11v6M12 7.5v.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );

  return (
    <span className={`infotip${text ? " infotip-has-text" : ""}`} ref={ref}>
      <button
        type="button"
        className="infotip-btn"
        aria-label={text ? undefined : label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {text && <span className="infotip-text">{text}</span>}
        {icon}
        {text && <span className="sr-only">: {label}</span>}
      </button>
      <span
        id={id}
        ref={popRef}
        role="note"
        className={`infotip-pop${open ? " is-open" : ""}`}
        hidden={!open}
        style={pos ? ({ left: pos.left, transform: "none", "--arrow-x": `${pos.arrow}px` } as CSSProperties) : undefined}
      >
        {children}
      </span>
    </span>
  );
}
