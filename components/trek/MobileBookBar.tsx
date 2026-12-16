"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Phones only (CSS): a booking bar pinned to the bottom of the screen once the hero's
 * buttons have scrolled away. Hidden again from the final call to action to the end of the page.
 */
export default function MobileBookBar({ price, bookHref, askHref }: { price: string; bookHref: string; askHref: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight;
      const inView = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.bottom > 0 && r.top < vh;
      };
      // Once the final call to action reaches the screen, stay hidden for the rest of the page
      // (Similar treks and the footer are about other treks, not this booking).
      const final = document.querySelector("#tp-final");
      const reachedFinal = final ? final.getBoundingClientRect().top < vh : false;
      setShow(window.scrollY > 200 && !inView("#tp-hero-cta") && !reachedFinal);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className={`tp-mbar${show ? " is-shown" : ""}`} aria-hidden={!show}>
      <div className="tp-mbar-price">
        <strong>From {price} <small>USD</small></strong>
        <span>50% deposit to book</span>
      </div>
      <a href={askHref} className="tp-mbar-ask" target="_blank" rel="noopener noreferrer" tabIndex={show ? 0 : -1} aria-label="Ask us a question on WhatsApp">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5zM8 10h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      </a>
      <Link href={bookHref} className="btn btn-primary tp-mbar-book" tabIndex={show ? 0 : -1}>Book</Link>
    </div>
  );
}
