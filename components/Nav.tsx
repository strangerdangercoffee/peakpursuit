"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import "./nav-menu.css";
import type { MenuLink, TreksMenu } from "@/lib/navMenu";

/** Hover timings (NN/g mega-menu guidance): a short pause before opening so the menu doesn't flash
 *  when the pointer passes over "Treks", and a longer one before closing so the trip down to the panel
 *  doesn't shut it. */
const OPEN_DELAY = 200;
const CLOSE_DELAY = 500;

function MenuList({ links, onPick, current }: { links: MenuLink[]; onPick: () => void; current: string }) {
  return (
    <ul className="mega-list">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} onClick={onPick} aria-current={l.href === current ? "page" : undefined}>
            <span className="mega-label">{l.label}</span>
            {l.note && <span className="mega-note">{l.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Nav({ menu }: { menu: TreksMenu }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // phone menu
  const [treksOpen, setTreksOpen] = useState(false); // Treks panel (desktop) or section (phone)
  const timer = useRef<number | null>(null);
  // True while the panel is open only because the pointer is over it. A click on the arrow then
  // keeps it open instead of closing it out from under the person.
  const byHover = useRef(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRef = useRef<HTMLLIElement>(null);
  const pathname = usePathname() ?? "";
  // Trek pages have their own "Book from $X" button in the section bar, so on desktop the
  // general "Book a Trek" button would sit right above it. It stays in the phone menu.
  const onTrekPage = /^\/treks\/[^/]+/.test(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clearTimer = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  const later = (fn: () => void, ms: number) => {
    clearTimer();
    timer.current = window.setTimeout(fn, ms);
  };

  const closeAll = useCallback(() => {
    clearTimer();
    byHover.current = false;
    setOpen(false);
    setTreksOpen(false);
  }, []);

  // Close everything when the page changes.
  useEffect(() => closeAll(), [pathname, closeAll]);

  // Escape closes the Treks panel and puts focus back on its button; a click elsewhere closes it.
  useEffect(() => {
    if (!treksOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTreksOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) setTreksOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [treksOpen]);

  // Hover only on devices with a real pointer; touch uses the button.
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (min-width: 769px)").matches;
  const onEnter = () =>
    canHover() &&
    later(() => {
      setTreksOpen((o) => {
        if (!o) byHover.current = true;
        return true;
      });
    }, OPEN_DELAY);
  const onLeave = () =>
    canHover() &&
    byHover.current &&
    later(() => {
      byHover.current = false;
      setTreksOpen(false);
    }, CLOSE_DELAY);
  // Keyboard: tabbing out of the Treks item closes the panel (W3C disclosure navigation pattern).
  const onBlur = (e: React.FocusEvent<HTMLLIElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      byHover.current = false;
      setTreksOpen(false);
    }
  };
  const current = pathname;

  return (
    <nav className={`nav${scrolled || treksOpen ? " scrolled" : ""}`} id="mainNav" aria-label="Main">
      <Link href="/" className="nav-logo" onClick={closeAll} aria-label="Peak Pursuit home">
        <Logo variant="simple" tone="light" size={24} />
      </Link>
      <ul className={`nav-links${open ? " open" : ""}`} id="navLinks">
        <li className={`nav-has-menu${treksOpen ? " is-open" : ""}`} ref={itemRef} onMouseEnter={onEnter} onMouseLeave={onLeave} onBlur={onBlur}>
          <span className="nav-menu-row">
            <Link href="/treks" onClick={closeAll}>
              Treks
            </Link>
            <button
              type="button"
              ref={toggleRef}
              className="nav-menu-toggle"
              aria-expanded={treksOpen}
              aria-controls="treks-menu"
              aria-label={treksOpen ? "Hide the treks menu" : "Show the treks menu"}
              onClick={() => {
                clearTimer();
                if (treksOpen && byHover.current) {
                  byHover.current = false; // opened by hover: the click pins it open
                  return;
                }
                byHover.current = false;
                setTreksOpen((o) => !o);
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </span>
          <div className="mega" id="treks-menu" hidden={!treksOpen}>
            <div className="mega-inner">
              <div className="mega-col mega-col-wide">
                <p className="mega-head">Nepal</p>
                <MenuList links={menu.nepal} onPick={closeAll} current={current} />
              </div>
              <div className="mega-col">
                <p className="mega-head">Tibet and Bhutan</p>
                <MenuList links={menu.beyond} onPick={closeAll} current={current} />
                <p className="mega-head">Ways to choose</p>
                <MenuList links={menu.ways} onPick={closeAll} current={current} />
              </div>
              <Link href="/#find" className="mega-feature" onClick={closeAll}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/team/raj-gokyo-lake.jpg" alt="" loading="lazy" />
                <span className="mega-feature-body">
                  <span className="mega-feature-title">Not sure where to start?</span>
                  <span className="mega-feature-text">Answer three quick questions and get three trek ideas that fit.</span>
                  <span className="mega-feature-cta">Take the trek quiz →</span>
                </span>
              </Link>
            </div>
            <div className="mega-foot">
              <Link href="/treks" onClick={closeAll}>
                See all {menu.total} treks →
              </Link>
            </div>
          </div>
        </li>
        <li>
          <Link href="/prepare" onClick={closeAll}>
            Prepare
          </Link>
        </li>
        <li>
          <Link href="/about" onClick={closeAll}>
            About
          </Link>
        </li>
        {menu.contact && (
          <li>
            <Link href="/contact" onClick={closeAll}>
              Contact
            </Link>
          </li>
        )}
        <li className={onTrekPage ? "nav-cta-item-trek" : undefined}>
          <Link href="/book" className="nav-cta" onClick={closeAll}>
            Book a Trek
          </Link>
        </li>
      </ul>
      <button
        type="button"
        className="nav-hamburger"
        id="hamburger"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="navLinks"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </nav>
  );
}
