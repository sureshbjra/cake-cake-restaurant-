"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * Shared scroll motion for public pages. Mark elements with:
 *  data-split      headline revealed word by word (masked)
 *  data-reveal     fades up when it scrolls in (batched)
 *  data-pop        3D flip-up for cards (batched)
 *  data-marquee    endless row, speeds up with scroll ("rev" to reverse)
 *  data-parallax   drifts with scroll (value = yPercent, default 12)
 *  data-zoom       image that settles from a zoom as it scrolls through
 * Everything is skipped when the visitor prefers reduced motion.
 */
export function useSiteMotion(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-split]", scope.current).forEach((el) => {
          SplitText.create(el, {
            type: "words",
            mask: "words",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 115,
                duration: 0.95,
                ease: "power4.out",
                stagger: 0.06,
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
              }),
          });
        });

        const reveal = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope.current);
        if (reveal.length) {
          gsap.set(reveal, { y: 40, opacity: 0 });
          ScrollTrigger.batch(reveal, {
            start: "top 92%",
            once: true,
            onEnter: (els) =>
              gsap.to(els, { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", stagger: 0.07, overwrite: true }),
          });
        }

        const pops = gsap.utils.toArray<HTMLElement>("[data-pop]", scope.current);
        if (pops.length) {
          gsap.set(pops, { y: 60, rotateX: -18, opacity: 0, transformPerspective: 900, transformOrigin: "50% 100%" });
          ScrollTrigger.batch(pops, {
            start: "top 94%",
            once: true,
            onEnter: (els) =>
              gsap.to(els, { y: 0, rotateX: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.06, overwrite: true }),
          });
        }

        gsap.utils.toArray<HTMLElement>("[data-marquee]", scope.current).forEach((row) => {
          const rev = row.dataset.marquee === "rev";
          const loop = gsap.fromTo(row, { xPercent: rev ? -50 : 0 }, { xPercent: rev ? 0 : -50, ease: "none", duration: 32, repeat: -1 });
          loop.totalTime(loop.duration() * 200);
          ScrollTrigger.create({
            trigger: row,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              const boost = gsap.utils.clamp(0, 5, Math.abs(self.getVelocity()) / 400);
              gsap.to(loop, { timeScale: (self.direction || 1) * (1 + boost), duration: 0.5, overwrite: true });
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-parallax]", scope.current).forEach((el) => {
          const amount = Number(el.dataset.parallax || 12);
          gsap.fromTo(
            el,
            { yPercent: -amount },
            { yPercent: amount, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-zoom]", scope.current).forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 1.22 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom 30%", scrub: true } }
          );
        });
      });
    },
    { scope, dependencies: deps, revertOnUpdate: true }
  );
}
