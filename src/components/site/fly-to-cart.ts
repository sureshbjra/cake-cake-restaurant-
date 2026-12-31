"use client";

import { gsap } from "gsap";

/** Flies a small copy of the dish photo from the tapped element to the cart button. */
export function flyToCart(from: HTMLElement | null, image: string) {
  if (typeof window === "undefined" || !from) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]")).filter(
    (el) => el.offsetParent !== null
  );
  const target = targets[targets.length - 1];
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 56;
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    backgroundImage: image ? `url("${image}")` : "none",
    backgroundColor: "#f2a922",
    backgroundSize: "cover",
    backgroundPosition: "center",
    boxShadow: "0 12px 30px rgba(38,19,14,.45), 0 0 0 3px #f2a922",
    zIndex: "100",
    pointerEvents: "none",
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap
    .timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { x: dx * 0.35, y: Math.min(dy, 0) - 80, scale: 1.15, duration: 0.32, ease: "power2.out" })
    .to(ghost, { x: dx, y: dy, scale: 0.25, opacity: 0.6, duration: 0.42, ease: "power2.in" })
    .to(target, { scale: 1.18, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, "-=0.08");
}
