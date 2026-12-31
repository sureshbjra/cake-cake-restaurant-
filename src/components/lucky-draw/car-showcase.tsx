"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

/** Final showroom angle of the car, in degrees (180 = nose straight down). */
const POSE = 155;

/**
 * Background scene for the lucky draw header: a road draws itself, a car
 * drives in along it, turning left and right, then parks on a glowing
 * showroom turntable, spins once and flashes its lights.
 * The car is a hand-drawn vector (no photo, no AI image).
 */
export function CarShowcase() {
  const stage = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const roadEdge = useRef<SVGPathElement>(null);
  const roadLine = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el || !road.current || !roadEdge.current || !roadLine.current || !svg.current || !car.current || !pad.current)
      return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tl: gsap.core.Timeline | null = null;
    let idle: gsap.core.Tween[] = [];
    let lastW = 0;

    const build = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      // Phones only change height when the address bar moves: skip that.
      if (tl && Math.abs(w - lastW) < 2) return;
      lastW = w;
      tl?.kill();
      idle.forEach((t) => t.kill());
      idle = [];

      const mobile = w < 1024;
      const carLen = mobile ? 118 : 168;
      car.current!.style.width = `${carLen * 0.5}px`;
      car.current!.style.height = `${carLen}px`;

      // Where the car parks: at the top of the screen on phones (the copy sits
      // under it), between the columns near the bottom on desktop.
      const vh = Math.min(h, window.innerHeight || h);
      const end = mobile ? { x: w * 0.5, y: 190 } : { x: w * 0.5, y: h - 150 };
      const points = mobile
        ? [
            { x: -80, y: vh * 0.7 },
            { x: w * 0.78, y: vh * 0.6 },
            { x: w * 0.22, y: vh * 0.47 },
            { x: w * 0.8, y: vh * 0.34 },
            end,
          ]
        : [
            { x: -120, y: h * 0.3 },
            { x: w * 0.28, y: h * 0.18 },
            { x: w * 0.62, y: h * 0.32 },
            { x: w * 0.38, y: h * 0.58 },
            { x: w * 0.7, y: h * 0.72 },
            end,
          ];
      const raw = MotionPathPlugin.arrayToRawPath(points, { curviness: 1.4 });
      const d = MotionPathPlugin.rawPathToString(raw);
      svg.current!.setAttribute("viewBox", `0 0 ${w} ${h}`);
      [road.current!, roadEdge.current!, roadLine.current!].forEach((p) => p.setAttribute("d", d));
      const len = road.current!.getTotalLength();

      gsap.set(pad.current, { left: end.x, top: end.y, xPercent: -50, yPercent: -50 });

      if (reduce) {
        gsap.set([road.current, roadEdge.current], { strokeDasharray: "none", strokeDashoffset: 0 });
        gsap.set(car.current, { left: end.x, top: end.y, xPercent: -50, yPercent: -50, rotation: POSE, opacity: 1 });
        gsap.set(pad.current, { opacity: 1, scale: 1 });
        gsap.set("[data-car-beam]", { opacity: 1 });
        return;
      }

      gsap.set([road.current, roadEdge.current], { strokeDasharray: len, strokeDashoffset: len });
      gsap.set(roadLine.current, { opacity: 0 });
      gsap.set(car.current, { left: 0, top: 0, xPercent: 0, yPercent: 0, x: 0, y: 0, rotation: 0, opacity: 0 });
      gsap.set(pad.current, { opacity: 0, scale: 0.4 });
      gsap.set("[data-car-beam]", { opacity: 0 });
      gsap.set("[data-car-lights]", { opacity: 0.35 });

      tl = gsap.timeline({ delay: 0.5 });
      tl.to([road.current, roadEdge.current], { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" })
        .to(roadLine.current, { opacity: 1, duration: 0.4 }, "-=0.3")
        .set(car.current, { opacity: 1 }, "-=0.4")
        .to(
          car.current,
          {
            motionPath: { path: road.current!, align: road.current!, alignOrigin: [0.5, 0.5], autoRotate: 90 },
            duration: mobile ? 4.6 : 5.2,
            ease: "power1.inOut",
          },
          "-=0.4"
        )
        // Road fades back so the parked car is the hero.
        .to([road.current, roadEdge.current, roadLine.current], { opacity: 0.35, duration: 1 }, "-=0.8")
        .to(pad.current, { opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.6)" }, "-=0.6")
        .to("[data-car-beam]", { opacity: 1, duration: 0.8 }, "<")
        // Showroom spin on the turntable, ending in a three-quarter pose.
        .to(car.current, { rotation: "+=360", duration: 2.4, ease: "power2.inOut" })
        // Settle in the same pose every time: nose towards the viewer, turned a little.
        .to(car.current, {
          rotation: () => {
            const r = Number(gsap.getProperty(car.current!, "rotation"));
            return POSE + 360 * Math.round((r - POSE) / 360);
          },
          duration: 0.9,
          ease: "power3.out",
        })
        .to("[data-car-lights]", { opacity: 1, duration: 0.12, yoyo: true, repeat: 3 })
        .to("[data-car-lights]", { opacity: 0.9, duration: 0.3 });

      tl.eventCallback("onComplete", () => {
        idle = [
          gsap.to("[data-car-ring]", { rotation: 360, duration: 18, ease: "none", repeat: -1 }),
          gsap.to("[data-car-shine]", { xPercent: 260, duration: 2.6, ease: "power2.inOut", repeat: -1, repeatDelay: 2.4 }),
        ];
      });
    };

    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(el);
    return () => {
      ro.disconnect();
      tl?.kill();
      idle.forEach((t) => t.kill());
    };
  }, []);

  return (
    <div ref={stage} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg ref={svg} className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <path ref={roadEdge} fill="none" stroke="#f2a922" strokeOpacity="0.28" strokeWidth="64" strokeLinecap="round" />
        <path ref={road} fill="none" stroke="#140806" strokeOpacity="0.85" strokeWidth="56" strokeLinecap="round" />
        <path
          ref={roadLine}
          fill="none"
          stroke="#faf1e6"
          strokeOpacity="0.55"
          strokeWidth="2.5"
          strokeDasharray="14 16"
          strokeLinecap="round"
        />
      </svg>

      {/* Showroom turntable */}
      <div ref={pad} className="absolute h-[210px] w-[210px] lg:h-[300px] lg:w-[300px]">
        <div
          data-car-beam
          className="absolute -top-[260%] left-1/2 h-[300%] w-[120%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_bottom,rgba(255,214,140,0.38),transparent_68%)] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)]"
        />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(242,169,34,0.45)_0%,rgba(242,169,34,0.12)_55%,transparent_72%)]" />
        <div
          data-car-ring
          className="absolute inset-[8%] rounded-full border-2 border-dashed border-[#f2a922]/70 shadow-[0_0_40px_rgba(242,169,34,0.45)]"
        />
        <div className="absolute inset-[18%] rounded-full border border-[#faf1e6]/25 bg-[#140806]/60" />
      </div>

      {/* The car */}
      <div ref={car} className="absolute will-change-transform">
        <TopDownCar />
      </div>
    </div>
  );
}

function TopDownCar() {
  return (
    <svg viewBox="0 0 100 200" className="h-full w-full overflow-visible drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)]">
      <defs>
        <linearGradient id="car-body" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#7a0f17" />
          <stop offset="0.22" stopColor="#c81d2a" />
          <stop offset="0.5" stopColor="#e8343f" />
          <stop offset="0.78" stopColor="#c81d2a" />
          <stop offset="1" stopColor="#6d0d14" />
        </linearGradient>
        <linearGradient id="car-glass" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3b4a5a" />
          <stop offset="1" stopColor="#0d141c" />
        </linearGradient>
        <linearGradient id="car-roof" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8f141d" />
          <stop offset="0.5" stopColor="#d42a35" />
          <stop offset="1" stopColor="#8f141d" />
        </linearGradient>
        <radialGradient id="car-head" cx="0.5" cy="1" r="1">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff6d6" stopOpacity="0" />
        </radialGradient>
        <clipPath id="car-clip">
          <path d="M22 14 Q50 0 78 14 Q92 22 92 46 L92 160 Q92 190 70 196 Q50 200 30 196 Q8 190 8 160 L8 46 Q8 22 22 14 Z" />
        </clipPath>
      </defs>

      {/* Headlight beams */}
      <g data-car-lights>
        <path d="M18 14 L-8 -70 L40 -70 Z" fill="url(#car-head)" />
        <path d="M82 14 L60 -70 L108 -70 Z" fill="url(#car-head)" />
      </g>

      {/* Wheels */}
      {[
        [2, 40],
        [86, 40],
        [2, 136],
        [86, 136],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="30" rx="4" fill="#0b0b0b" />
      ))}

      {/* Body */}
      <path
        d="M22 14 Q50 0 78 14 Q92 22 92 46 L92 160 Q92 190 70 196 Q50 200 30 196 Q8 190 8 160 L8 46 Q8 22 22 14 Z"
        fill="url(#car-body)"
      />
      <g clipPath="url(#car-clip)">
        {/* Moving shine */}
        <rect data-car-shine x="-60" y="-10" width="30" height="230" fill="#ffffff" opacity="0.18" transform="skewX(-18)" />
      </g>
      {/* Bonnet lines */}
      <path d="M32 20 Q50 30 32 56 M68 20 Q50 30 68 56" fill="none" stroke="#5a0a10" strokeOpacity="0.55" strokeWidth="1.4" />
      {/* Windscreen */}
      <path d="M20 66 Q50 54 80 66 L74 88 Q50 82 26 88 Z" fill="url(#car-glass)" />
      {/* Roof */}
      <rect x="25" y="88" width="50" height="56" rx="9" fill="url(#car-roof)" />
      <rect x="32" y="96" width="36" height="40" rx="6" fill="#1a0608" fillOpacity="0.35" />
      {/* Side windows */}
      <path d="M17 72 L24 90 L24 142 L17 150 Z M83 72 L76 90 L76 142 L83 150 Z" fill="url(#car-glass)" />
      {/* Rear screen */}
      <path d="M26 144 Q50 150 74 144 L78 162 Q50 170 22 162 Z" fill="url(#car-glass)" />
      {/* Mirrors */}
      <path d="M8 70 L0 74 L2 82 L10 80 Z M92 70 L100 74 L98 82 L90 80 Z" fill="#9e1520" />
      {/* Headlights */}
      <path d="M16 18 Q24 10 34 10 L30 20 Q22 22 16 24 Z M84 18 Q76 10 66 10 L70 20 Q78 22 84 24 Z" fill="#fff2c4" />
      {/* Tail lights */}
      <path d="M12 180 Q16 190 28 194 L30 186 Q18 184 12 176 Z M88 180 Q84 190 72 194 L70 186 Q82 184 88 176 Z" fill="#ff3b2f" />
    </svg>
  );
}
