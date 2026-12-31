"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Smooth-scrolls to an element, using Lenis when it is running. */
export function scrollToEl(el: HTMLElement, offset = -80) {
  if (window.__lenis) window.__lenis.scrollTo(el, { offset, duration: 1.1 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}

/**
 * Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger
 * animations stay in sync with the smoothed scroll position.
 * Skipped for reduced motion and on the admin dashboard.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Phones resize the viewport when the address bar hides; don't recalculate
    // every scroll animation for that, it causes jumps.
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (isAdmin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: { offset: -80 },
      prevent: (node) => Boolean(node.closest?.("dialog,[data-lenis-prevent]")),
    });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, [isAdmin]);

  return <>{children}</>;
}
