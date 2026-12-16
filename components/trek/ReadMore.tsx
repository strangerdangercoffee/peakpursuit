"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * On phones, hides `children` behind a "Read more" button so long intros don't push the
 * useful parts of the page down. On wider screens everything shows and the button is hidden
 * (see .readmore in trek-page.css). The text is always in the HTML, so search engines see it.
 */
export default function ReadMore({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`readmore${open ? " is-open" : ""}`}>
      <div className="readmore-body" id={id}>
        {children}
      </div>
      <button type="button" className="readmore-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
