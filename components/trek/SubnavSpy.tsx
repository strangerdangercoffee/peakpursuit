"use client";

import { useEffect } from "react";

/**
 * Highlights the section-bar link for the part of the page you're reading, and on phones
 * slides the bar sideways so that link is always visible.
 * Works on the existing links: <nav class="tp-subnav"> … <a href="#id">.
 */
export default function SubnavSpy() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".tp-subnav-links");
    if (!bar) return;
    const links = Array.from(bar.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const sections = links
      .map((a) => document.getElementById(a.getAttribute("href")!.slice(1)))
      .filter((s): s is HTMLElement => !!s);
    if (!sections.length) return;

    let current = "";
    const update = () => {
      // The section whose top has passed just below the sticky bars is the current one.
      const line = 160;
      let id = "";
      for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
      if (id === current) return;
      current = id;
      for (const a of links) {
        const on = a.getAttribute("href") === `#${id}`;
        if (on) {
          a.setAttribute("aria-current", "true");
          const left = a.offsetLeft - 32; // clear the fade at the bar's left edge
          if (left < bar.scrollLeft || a.offsetLeft + a.offsetWidth > bar.scrollLeft + bar.clientWidth) {
            bar.scrollTo({ left, behavior: "smooth" });
          }
        } else a.removeAttribute("aria-current");
      }
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  // The bar's Book button only shows between the hero's Book buttons and the final Book
  // section: hidden while the hero buttons are on screen, and hidden again once the final
  // Book section's buttons come into view, so the page never shows two Book buttons at once. Checked on every
  // scroll frame (not an IntersectionObserver, which can lag behind fast scrolling).
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".tp-subnav");
    const hero = document.querySelector<HTMLElement>("#tp-hero-cta .tp-hero-buttons");
    const final = document.querySelector<HTMLElement>("#tp-final .tp-cta-buttons");
    if (!nav || !hero) return;
    nav.classList.add("watch-hero");
    const check = () => {
      // Where the bar's bottom edge sits once it sticks (its CSS top + its height).
      const line = (parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight;
      const pastHero = hero.getBoundingClientRect().bottom < line;
      const atFinal = !!final && final.getBoundingClientRect().top < window.innerHeight;
      nav.classList.toggle("is-past-hero", pastHero && !atFinal);
    };
    // Two layout reads per scroll event is cheap, so no frame batching needed.
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      nav.classList.remove("watch-hero", "is-past-hero");
    };
  }, []);
  return null;
}
