"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { BAKERY_CAKES, CAKE_PHOTOS, SWEET_ITEMS } from "@/data/feast-data";
import { RESTAURANT_INFO } from "@/data/mughlai-data";
import {
  CallButton,
  FeastFooter,
  FeastHeader,
  LuckyDrawBand,
  Photo,
  PriceLine,
  Sprinkle,
  Strawberry,
} from "@/components/feast/shared";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/** A glaze cap across the top edge of the cake card, with rounded drips. */
function dripPath(y0: number, drips: [number, number, number][]) {
  const top = y0 - 8;
  const base = y0 + 10;
  let d = `M0 ${top} H400 V${base}`;
  for (const [x, w, len] of [...drips].sort((a, b) => b[0] - a[0])) {
    const r = x + w / 2;
    const l = x - w / 2;
    const end = base + len;
    d += ` L${r} ${base} C${r} ${base + len * 0.75} ${r} ${end} ${x} ${end} C${l} ${end} ${l} ${base + len * 0.75} ${l} ${base}`;
  }
  return `${d} L0 ${base} Z`;
}

const CHOC_DRIPS: [number, number, number][] = [
  [30, 18, 46], [78, 22, 90], [126, 16, 38], [170, 24, 120], [222, 18, 60], [262, 22, 104], [310, 16, 44], [352, 22, 82],
];
const CREAM_DRIPS: [number, number, number][] = [
  [52, 16, 30], [104, 20, 58], [150, 14, 24], [196, 22, 70], [246, 16, 36], [290, 20, 62], [336, 14, 28], [378, 16, 40],
];

const SPRINKLE_COLORS = ["#f2a922", "#ff7aa8", "#7fd0ff", "#fff3e2", "#9be07a", "#d7192f"];

/** Garnish positions for the sweets section: [left %, top %, depth]. */
const BITS: [number, number, number][] = [
  [4, 8, 1.6], [92, 5, 1.2], [14, 30, 0.8], [86, 28, 1.8], [6, 58, 1.3], [94, 52, 0.9], [48, 3, 1.1],
  [20, 82, 1.7], [78, 78, 1.0], [60, 92, 1.4], [34, 46, 0.7], [70, 40, 1.5],
];

export function CakeExperience() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        // Show every scene in its finished state.
        gsap.set("[data-c-clip-choc], [data-c-clip-cream]", { attr: { height: 400 } });
        gsap.set("[data-c-stream]", { opacity: 0 });
        gsap.set("[data-c-line2]", { opacity: 1, y: 0 });
        gsap.set("[data-c-panel]", { opacity: 0 });
        gsap.set("[data-c-knife]", { opacity: 0 });
        gsap.set("[data-c-dark]", { "--r": "90%" });
        gsap.set("[data-c-flame]", { opacity: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const small = window.matchMedia("(max-width: 767px)").matches;

        /* 1. Hero: chocolate pours, then cream drips and a cherry lands as you scroll. */
        const split = SplitText.create("[data-c-title]", { type: "chars,words", charsClass: "inline-block" });
        gsap.set("[data-c-cherry]", { y: -520, rotate: -30 });

        const intro = gsap.timeline({ delay: 0.25 });
        intro
          .from(split.chars, { yPercent: 110, opacity: 0, rotate: 8, stagger: 0.028, duration: 0.8, ease: "power4.out" })
          .from("[data-c-sub]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.4")
          .from("[data-c-card]", { y: 80, scale: 0.92, opacity: 0, duration: 1.1, ease: "power3.out" }, 0.2)
          .fromTo("[data-c-stream]", { strokeDashoffset: 720 }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.in" }, 0.7)
          .to("[data-c-clip-choc]", { attr: { height: 400 }, duration: 2.2, ease: "power2.out" }, 1.55)
          .from("[data-c-pool]", { scaleX: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "power2.out" }, 1.5);

        const hero = gsap.timeline({
          scrollTrigger: { trigger: "[data-c-hero]", start: "top top", end: small ? "+=110%" : "+=140%", scrub: 0.6, pin: true, anticipatePin: 1 },
        });
        hero
          .to("[data-c-stream]", { strokeDashoffset: -720, duration: 1, ease: "none" }, 0)
          .to("[data-c-pool]", { opacity: 0, duration: 0.4 }, 0.6)
          .to("[data-c-clip-cream]", { attr: { height: 400 }, duration: 1.4, ease: "power1.out" }, 0.5)
          .to("[data-c-cherry]", { y: 0, rotate: 0, duration: 1, ease: "bounce.out" }, 1.4)
          .to("[data-c-title-wrap]", { y: small ? -30 : -60, opacity: 0.25, duration: 1 }, 1.2)
          .fromTo("[data-c-line2]", { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 1.9)
          .to("[data-c-card]", { scale: 1.04, duration: 1.2 }, 1.4)
          .to("[data-c-glow]", { scale: 1.35, opacity: 0.9, duration: 2 }, 0);

        /* 2. The slice: a knife comes down the middle, then the cake opens to show its layers. */
        const slice = gsap.timeline({
          scrollTrigger: { trigger: "[data-c-slice]", start: "top top", end: small ? "+=120%" : "+=150%", scrub: 0.6, pin: true, anticipatePin: 1 },
        });
        slice
          .fromTo("[data-c-knife]", { yPercent: -125 }, { yPercent: 30, duration: 1.2, ease: "power1.inOut" }, 0)
          .fromTo("[data-c-cut]", { scaleY: 0 }, { scaleY: 1, duration: 1.1, ease: "power1.inOut" }, 0.1)
          .to("[data-c-knife]", { yPercent: 160, opacity: 0, duration: 0.6 }, 1.2)
          .to("[data-c-panel='l']", { xPercent: -104, duration: 1, ease: "power2.inOut" }, 1.35)
          .to("[data-c-panel='r']", { xPercent: 104, duration: 1, ease: "power2.inOut" }, 1.35)
          .to("[data-c-cut]", { opacity: 0, duration: 0.3 }, 1.35)
          .fromTo("[data-c-slice-photo]", { scale: 1.15 }, { scale: 1, duration: 1.6, ease: "power2.out" }, 1.3)
          .fromTo("[data-c-slice-copy]", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 2);

        /* 3. Sweets: cards rise at different speeds, garnishes drift in layers. */
        gsap.utils.toArray<HTMLElement>("[data-c-card-item]").forEach((card, i) => {
          gsap.from(card, {
            y: 90 + (i % 3) * 40,
            opacity: 0,
            rotate: i % 2 ? 3 : -3,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 92%" },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-c-bit]").forEach((bit) => {
          const depth = Number(bit.dataset.depth || 1);
          gsap.fromTo(
            bit,
            { y: 160 * depth, rotate: -40 * depth },
            {
              y: -220 * depth,
              rotate: 60 * depth,
              ease: "none",
              scrollTrigger: { trigger: "[data-c-sweets]", start: "top bottom", end: "bottom top", scrub: 0.5 },
            },
          );
        });

        /* 4. Dark room: a flame catches, and candlelight spreads over the birthday cake. */
        const candle = gsap.timeline({
          scrollTrigger: { trigger: "[data-c-dark]", start: "top top", end: small ? "+=110%" : "+=140%", scrub: 0.6, pin: true, anticipatePin: 1 },
        });
        candle
          .fromTo("[data-c-flame]", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(3)" }, 0.1)
          .fromTo("[data-c-dark]", { "--r": "0%" }, { "--r": "95%", duration: 1.6, ease: "power1.in" }, 0.5)
          .to("[data-c-flame]", { opacity: 0, scale: 1.6, duration: 0.6 }, 1.3)
          .fromTo("[data-c-dark-copy]", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 1.4);
        gsap.to("[data-c-flame-core]", { scaleY: 1.12, scaleX: 0.9, duration: 0.12, repeat: -1, yoyo: true, ease: "sine.inOut", transformOrigin: "50% 100%" });

        return () => split.revert();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="bg-[#140806] text-[#faf1e6]">
      <FeastHeader />

      <main id="main-content">
        {/* 1. Hero: the pour */}
        <section data-c-hero className="relative h-[100svh] overflow-hidden">
          <div
            data-c-glow
            aria-hidden="true"
            className="absolute top-[55%] left-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#6b3218_0%,rgba(107,50,24,0.35)_40%,transparent_70%)] opacity-70"
          />
          <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[auto_1fr] items-center gap-4 px-5 pt-24 pb-8 sm:px-8 lg:grid-cols-2 lg:grid-rows-1 lg:px-12 lg:pt-16">
            <div className="relative z-10 text-center lg:text-left">
              <div data-c-title-wrap>
                <p data-c-sub className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">
                  Cake &amp; Cake bakery
                </p>
                <h1 data-c-title className="mt-3 font-serif text-5xl leading-[1.05] font-bold sm:text-7xl">
                  Made to melt.
                </h1>
              </div>
              <p data-c-line2 className="mt-3 font-serif text-2xl text-[#f2a922] italic opacity-0 sm:text-3xl">
                With a cherry on top.
              </p>
              <p data-c-sub className="mx-auto mt-4 max-w-md text-base text-[#faf1e6]/80 sm:text-lg lg:mx-0">
                Cakes, desserts and shakes at Cake &amp; Cake, {RESTAURANT_INFO.address.charAt(0).toLowerCase()}
                {RESTAURANT_INFO.address.slice(1)}.
              </p>
            </div>

            <div className="relative flex h-full items-end justify-center lg:items-center">
              <div
                data-c-card
                className="relative aspect-[4/5] w-[min(70vw,36svh)] lg:w-[min(30vw,62svh)]"
              >
                <Photo
                  src={CAKE_PHOTOS.hero}
                  alt="Chocolate cake with a glossy chocolate glaze"
                  eager
                  className="absolute inset-0 rounded-[28px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)]"
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 700"
                  className="pointer-events-none absolute left-0 w-full overflow-visible"
                  style={{ top: "-40%", height: "140%" }}
                >
                  <defs>
                    <linearGradient id="c-choc" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#5a2a14" />
                      <stop offset="60%" stopColor="#3b1a0b" />
                      <stop offset="100%" stopColor="#24100a" />
                    </linearGradient>
                    <linearGradient id="c-stream-g" x1="0" x2="1">
                      <stop offset="0%" stopColor="#2a1208" />
                      <stop offset="40%" stopColor="#7a3d1d" />
                      <stop offset="55%" stopColor="#b8703a" />
                      <stop offset="70%" stopColor="#5a2a14" />
                      <stop offset="100%" stopColor="#2a1208" />
                    </linearGradient>
                    <linearGradient id="c-cream" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#fffaf2" />
                      <stop offset="100%" stopColor="#f1dfc6" />
                    </linearGradient>
                    <radialGradient id="c-cherry-g" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#ff6b6b" />
                      <stop offset="45%" stopColor="#c4101f" />
                      <stop offset="100%" stopColor="#5e0610" />
                    </radialGradient>
                    <clipPath id="c-clip-choc">
                      <rect data-c-clip-choc x="-10" y="180" width="420" height="0" />
                    </clipPath>
                    <clipPath id="c-clip-cream">
                      <rect data-c-clip-cream x="-10" y="176" width="420" height="0" />
                    </clipPath>
                  </defs>

                  {/* The pour */}
                  <path
                    data-c-stream
                    d="M200 -20 C200 80 202 140 200 206"
                    stroke="url(#c-stream-g)"
                    strokeWidth="20"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray="720"
                    strokeDashoffset="720"
                  />
                  <ellipse data-c-pool cx="200" cy="200" rx="60" ry="9" fill="#3b1a0b" />

                  {/* Chocolate glaze running over the top edge */}
                  <g clipPath="url(#c-clip-choc)">
                    <path d={dripPath(200, CHOC_DRIPS)} fill="url(#c-choc)" />
                    <path d="M6 196 H394" stroke="#c98a52" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
                    {CHOC_DRIPS.map(([x, , len]) => (
                      <ellipse key={x} cx={x - 3} cy={210 + len * 0.55} rx="2.2" ry={Math.max(4, len * 0.2)} fill="#fff" opacity="0.22" />
                    ))}
                  </g>

                  {/* Cream on top of the chocolate */}
                  <g clipPath="url(#c-clip-cream)">
                    <path d={dripPath(192, CREAM_DRIPS)} fill="url(#c-cream)" />
                    <path d="M10 186 H390" stroke="#fff" strokeWidth="3" opacity="0.8" strokeLinecap="round" />
                  </g>

                  {/* The cherry */}
                  <g data-c-cherry>
                    <path d="M202 154 C206 132 218 118 236 110" stroke="#4d6b26" strokeWidth="4" fill="none" strokeLinecap="round" />
                    <circle cx="200" cy="168" r="22" fill="url(#c-cherry-g)" />
                    <ellipse cx="192" cy="160" rx="7" ry="4" fill="#fff" opacity="0.55" transform="rotate(-30 192 160)" />
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 2. The slice */}
        <section data-c-slice className="relative flex h-[100svh] items-center overflow-hidden bg-[#faf1e6] text-[#26130e]">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
            <h2 className="font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">One cut. Every layer.</h2>
            <div className="relative mt-8 aspect-[4/3] w-full overflow-hidden rounded-[28px] shadow-[0_30px_70px_-25px_rgba(38,19,14,0.6)] sm:aspect-[16/9]">
              <div data-c-slice-photo className="absolute inset-0">
                <Photo src={CAKE_PHOTOS.slice} alt="A slice of layered chocolate cake" className="h-full w-full" />
              </div>
              {(["l", "r"] as const).map((side) => (
                <div
                  key={side}
                  data-c-panel={side}
                  aria-hidden="true"
                  className={`absolute inset-y-0 w-1/2 ${side === "l" ? "left-0" : "right-0"} bg-[linear-gradient(135deg,#3b1a0b_0%,#5a2a14_35%,#8a4a22_48%,#4a210d_60%,#24100a_100%)]`}
                >
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_38px,rgba(255,255,255,0.04)_38px_40px)]" />
                  <span
                    className={`absolute top-1/2 -translate-y-1/2 font-serif text-[9vw] font-bold text-[#faf1e6]/10 sm:text-7xl ${side === "l" ? "right-4" : "left-4"}`}
                  >
                    {side === "l" ? "Cake" : "& Cake"}
                  </span>
                </div>
              ))}
              <span
                data-c-cut
                aria-hidden="true"
                className="absolute inset-y-0 left-1/2 w-[3px] origin-top -translate-x-1/2 bg-[#f5d9b5] shadow-[0_0_12px_rgba(245,217,181,0.9)]"
              />
              <svg
                data-c-knife
                aria-hidden="true"
                viewBox="0 0 60 300"
                className="absolute top-0 left-1/2 h-[80%] -translate-x-1/2 drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
              >
                <defs>
                  <linearGradient id="c-blade" x1="0" x2="1">
                    <stop offset="0%" stopColor="#8d949c" />
                    <stop offset="45%" stopColor="#f4f6f8" />
                    <stop offset="60%" stopColor="#c7ccd2" />
                    <stop offset="100%" stopColor="#7b828a" />
                  </linearGradient>
                </defs>
                <rect x="18" y="0" width="24" height="96" rx="8" fill="#2a1208" />
                <circle cx="30" cy="22" r="3" fill="#c98a52" />
                <circle cx="30" cy="70" r="3" fill="#c98a52" />
                <rect x="14" y="92" width="32" height="10" rx="3" fill="#b9bfc6" />
                <path d="M16 102 H44 V250 Q44 290 30 298 Q16 290 16 250 Z" fill="url(#c-blade)" />
              </svg>
            </div>
            <p data-c-slice-copy className="mt-6 max-w-xl text-lg text-[#5a4239]">
              Whole cakes, pastries and desserts wait at our bakery counter. Call us to ask what&apos;s fresh today.
            </p>
          </div>
        </section>

        {/* 3. Sweets with real prices */}
        <section data-c-sweets className="relative overflow-hidden bg-[#fbf3e8] py-24 text-[#26130e] sm:py-32">
          {BITS.map(([left, top, depth], i) => (
            <div key={i} data-c-bit data-depth={depth} className="absolute" style={{ left: `${left}%`, top: `${top}%` }}>
              {i % 3 === 0 ? (
                <Strawberry size={34 + depth * 14} className="static" style={{ position: "relative" }} />
              ) : (
                <Sprinkle color={SPRINKLE_COLORS[i % SPRINKLE_COLORS.length]} className="static" style={{ position: "relative" }} />
              )}
            </div>
          ))}

          <div className="relative mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
            <p className="text-xs font-bold tracking-[0.3em] text-[#6b121b] uppercase">Sweet things</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">
              Shakes, scoops and falooda. Real prices.
            </h2>

            <ul className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {SWEET_ITEMS.map((item) => (
                <li
                  key={item.name}
                  data-c-card-item
                  className="group overflow-hidden rounded-[22px] bg-white shadow-[0_20px_50px_-25px_rgba(38,19,14,0.45)]"
                >
                  <Photo
                    src={item.image}
                    alt={item.name}
                    className="aspect-square"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="p-4 sm:p-5">
                    <h3 className="text-sm font-semibold sm:text-base">{item.name}</h3>
                    <div className="mt-1">
                      <PriceLine item={item} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <h3 className="mt-20 font-serif text-3xl font-bold sm:text-4xl">From our bakery counter</h3>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6">
              {BAKERY_CAKES.map((item) => (
                <li
                  key={item.name}
                  data-c-card-item
                  className="flex items-center gap-4 overflow-hidden rounded-[22px] bg-white p-3 shadow-[0_20px_50px_-25px_rgba(38,19,14,0.45)]"
                >
                  <Photo src={item.image} alt={item.name} className="h-28 w-28 flex-none rounded-2xl sm:h-32 sm:w-32" />
                  <div>
                    <h4 className="font-serif text-xl font-bold">{item.name}</h4>
                    <p className="mt-1 text-sm text-[#5a4239]">{item.note}</p>
                    <div className="mt-2">
                      <PriceLine item={item} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. The dark room and the candle */}
        <section
          data-c-dark
          className="relative h-[100svh] overflow-hidden bg-black"
          style={{ ["--r" as string]: "0%" }}
        >
          <Photo src={CAKE_PHOTOS.candles} alt="A birthday cake with lit candles" className="absolute inset-0" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black"
            style={{
              WebkitMaskImage: "radial-gradient(circle at 50% 42%, transparent var(--r), black calc(var(--r) + 22%))",
              maskImage: "radial-gradient(circle at 50% 42%, transparent var(--r), black calc(var(--r) + 22%))",
            }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,170,60,0.18),transparent_55%)]" />
          <svg data-c-flame aria-hidden="true" viewBox="0 0 60 120" className="absolute top-[42%] left-1/2 h-28 w-14 -translate-x-1/2 -translate-y-3/4 opacity-0">
            <defs>
              <radialGradient id="c-flame-g" cx="50%" cy="70%" r="60%">
                <stop offset="0%" stopColor="#fffbe6" />
                <stop offset="40%" stopColor="#ffd36b" />
                <stop offset="80%" stopColor="#ff8a1f" />
                <stop offset="100%" stopColor="#ff8a1f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="80" r="30" fill="#ffb347" opacity="0.25" />
            <path data-c-flame-core d="M30 6C42 34 48 58 44 76 40 94 20 94 16 76 12 58 18 34 30 6Z" fill="url(#c-flame-g)" />
            <rect x="28" y="90" width="4" height="30" fill="#2a1208" />
          </svg>

          <div
            data-c-dark-copy
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-5 pt-24 pb-14 text-center"
          >
            <h2 className="font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">Light up your special day.</h2>
            <p className="mx-auto mt-3 max-w-md text-lg text-[#faf1e6]/85">
              Birthday cakes from Cake &amp; Cake. Call us to order yours.
            </p>
            <div className="mt-6 flex justify-center">
              <CallButton>Order for your special day</CallButton>
            </div>
          </div>
        </section>

        {/* 5. Lucky draw */}
        <LuckyDrawBand />
      </main>

      <FeastFooter />
    </div>
  );
}
