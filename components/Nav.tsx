"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Trek pages have their own "Book from $X" button in the section bar, so on desktop the
  // general "Book a Trek" button would sit right above it. It stays in the phone menu.
  const onTrekPage = /^\/treks\/[^/]+/.test(usePathname() ?? "");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);

  return (
    <nav className={`nav${scrolled ? " scrolled" : ""}`} id="mainNav">
      <Link href="/" className="nav-logo" onClick={close} aria-label="Peak Pursuit home">
        <Logo variant="simple" tone="light" size={24} />
      </Link>
      <ul className={`nav-links${open ? " open" : ""}`} id="navLinks">
        <li>
          <Link href="/treks" onClick={close}>
            Treks
          </Link>
        </li>
        <li>
          <Link href="/prepare" onClick={close}>
            Prepare
          </Link>
        </li>
        <li>
          <Link href="/gear" onClick={close}>
            Gear Rental
          </Link>
        </li>
        <li>
          <Link href="/about" onClick={close}>
            About
          </Link>
        </li>
        <li className={onTrekPage ? "nav-cta-item-trek" : undefined}>
          <Link href="/book" className="nav-cta" onClick={close}>
            Book a Trek
          </Link>
        </li>
      </ul>
      <div
        className="nav-hamburger"
        id="hamburger"
        onClick={() => setOpen((o) => !o)}
        role="button"
        aria-label="Toggle navigation"
      >
        <span></span>
        <span></span>
        <span></span>
      </div>
    </nav>
  );
}
