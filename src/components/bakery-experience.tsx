"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Flame, Layers } from "lucide-react";
import { CakeCanvasWrapper } from "@/components/cake-canvas-wrapper";
import { CartDrawer } from "@/components/cart-drawer";
import { MenuSection } from "@/components/menu-section";
import { Navbar } from "@/components/navbar";
import { OrderFormSection } from "@/components/order-form-section";
import { CAKE_FLAVORS, RESTAURANT_HIGHLIGHTS } from "@/data/bakery-data";
import { formatINR } from "@/lib/utils";
import { useBakeryStore } from "@/store/use-bakery-store";

gsap.registerPlugin(ScrollTrigger);

export function BakeryExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorialRef = useRef<HTMLElement>(null);
  const [weightKg, setWeightKg] = useState<number>(1.5);
  const [eggless, setEggless] = useState<boolean>(true);

  const activeFlavor = useBakeryStore((s) => s.activeFlavor);
  const isExploded = useBakeryStore((s) => s.isExploded);
  const toggleExploded = useBakeryStore((s) => s.toggleExploded);
  const candlesLit = useBakeryStore((s) => s.candlesLit);
  const toggleCandlesLit = useBakeryStore((s) => s.toggleCandlesLit);
  const setSelectedCakeForForm = useBakeryStore(
    (s) => s.setSelectedCakeForForm
  );

  // Thin caramel-gold scroll progress bar
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  // Parallax plate image inside Section 02
  const { scrollYProgress: plateProgress } = useScroll({
    target: editorialRef,
    offset: ["start end", "end start"],
  });
  const plateY = useTransform(plateProgress, [0, 1], [46, -46]);
  const plateScale = useTransform(plateProgress, [0, 0.5, 1], [0.94, 1.03, 0.97]);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-item").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    },
    { scope: containerRef }
  );

  const flavorObj =
    CAKE_FLAVORS.find((f) => f.id === activeFlavor) ?? CAKE_FLAVORS[0];
  const estimatedPrice = Math.round(
    flavorObj.pricePerKg * weightKg + (eggless ? 120 : 0)
  );
  const estimatedServes = `${Math.round(weightKg * 8)}–${Math.round(
    weightKg * 10
  )} guests`;

  const handleLockEstimate = () => {
    setSelectedCakeForForm(
      `${flavorObj.name} · ${weightKg} kg (${
        eggless ? "Eggless" : "Classic Egg"
      }) · Est. ${formatINR(estimatedPrice)}`
    );
    document.getElementById("reserve")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={containerRef} id="top" className="flex min-h-full flex-col">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[#d49b54]"
      />

      <Navbar />

      <main id="main-content" className="flex-1">
        {/* SECTION 01 — Deep Burgundy Luxury Hero */}
        <section
          id="showcase"
          className="relative flex min-h-[100svh] items-center overflow-hidden bg-[radial-gradient(circle_at_72%_44%,#621c16_0%,#4a1410_38%,#3a0d0a_72%,#290806_100%)] pt-24 pb-16 text-[#f3efe6]"
        >
          {/* Left vertical editorial marker */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 hidden -translate-y-1/2 flex-col items-center gap-4 text-[#f3efe6]/45 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.32em] uppercase">
              SECTION 01
            </span>
            <span className="h-10 w-px bg-[#f3efe6]/25" />
            <span className="font-serif text-sm font-semibold">01</span>
          </div>

          <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={flavorObj.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.32, ease: "easeOut" }}
                  className="flex flex-col items-start"
                >
                  <p className="hero-stagger text-[11px] font-semibold tracking-[0.32em] uppercase text-[#d49b54]">
                    {flavorObj.eyebrow}
                  </p>

                  <h1
                    tabIndex={-1}
                    className="hero-stagger mt-4 font-serif text-5xl font-bold leading-[0.98] tracking-[-0.015em] text-[#f3efe6] sm:text-6xl lg:text-[4.4rem]"
                  >
                    {flavorObj.headlineTop}
                    <br />
                    {flavorObj.headlineAccent}
                  </h1>

                  <p className="hero-stagger mt-6 max-w-sm text-base leading-relaxed text-[#f3efe6]/78">
                    {flavorObj.tagline}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#menu"
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#f3efe6] px-7 py-3 text-[11px] font-bold tracking-[0.2em] uppercase text-[#1e1916] shadow-lg transition-transform hover:scale-[1.03] hover:bg-white active:scale-95"
                >
                  EXPLORE THE MENU
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Minimal luxury 3D action controls */}
              <div className="hero-stagger mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleExploded}
                  aria-pressed={isExploded}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    isExploded
                      ? "border-[#d49b54] bg-[#d49b54] text-[#1e1916]"
                      : "border-[#f3efe6]/28 text-[#f3efe6]/85 hover:border-[#d49b54] hover:text-[#d49b54]"
                  }`}
                >
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  {isExploded ? "STACK LAYERS" : "EXPLODE LAYERS"}
                </button>
                <button
                  type="button"
                  onClick={toggleCandlesLit}
                  aria-pressed={candlesLit}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    candlesLit
                      ? "border-[#d49b54]/70 text-[#f3cf95] hover:border-[#f3cf95]"
                      : "border-[#f3efe6]/28 text-[#f3efe6]/85 hover:border-[#d49b54]"
                  }`}
                >
                  <Flame className="h-3 w-3" aria-hidden="true" />
                  {candlesLit ? "BLOW OUT CANDLES" : "LIGHT CANDLES"}
                </button>
              </div>
            </div>

            {/* Full-bleed Floating 3D Cake Column */}
            <div className="hero-stagger lg:col-span-7">
              <CakeCanvasWrapper />
            </div>
          </div>
        </section>

        {/* SECTION 02 — Warm Cream Editorial Centerpiece (matches ROSSO scroll transition) */}
        <section
          ref={editorialRef}
          id="editorial"
          className="relative overflow-hidden bg-[#f3efe6] py-24 text-[#1e1916] sm:py-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 left-4 hidden flex-col items-center gap-4 text-[#1e1916]/40 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
              SECTION 02
            </span>
            <span className="h-10 w-px bg-[#1e1916]/25" />
            <span className="font-serif text-sm font-semibold">02</span>
          </div>

          <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
            <p className="reveal-item text-[11px] font-semibold tracking-[0.3em] uppercase text-[#4a1410]">
              THE PATISSERIE
            </p>
            <h2 className="reveal-item mt-4 font-serif text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              YOU DESERVE
              <br />A MASTERPIECE.
            </h2>
            <p className="reveal-item mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#5f5148]">
              Every tier is hand-layered before dawn with single-origin dark
              chocolate, cultured butter, and real berry reductions — crafted to
              linger long after the last slice.
            </p>

            {/* Centered Editorial Dark Ceramic Plate Showcase with scroll parallax */}
            <motion.div
              style={{ y: plateY, scale: plateScale }}
              className="relative mx-auto mt-14 flex aspect-square max-w-[22rem] items-center justify-center sm:max-w-[27rem]"
            >
              {/* Soft tabletop shadow */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full bg-[radial-gradient(circle_at_center,rgba(30,25,22,0.28)_0%,transparent_72%)] blur-2xl translate-y-6"
              />
              {/* Outer matte charcoal ceramic plate */}
              <div className="relative flex h-full w-full items-center justify-center rounded-full border border-[#d49b54]/30 bg-[radial-gradient(circle_at_35%_30%,#342c27_0%,#1e1916_62%,#120e0c_100%)] shadow-[0_34px_80px_rgba(30,25,22,0.34)]">
                {/* Inner rim */}
                <div className="flex h-[78%] w-[78%] items-center justify-center rounded-full border border-[#f3efe6]/10 bg-[radial-gradient(circle_at_40%_35%,#2b231e_0%,#191411_78%)]">
                  {/* Illustrated luxury layered cake slice */}
                  <svg
                    viewBox="0 0 260 220"
                    role="img"
                    aria-label="Illustration of a layered velvet cake slice with glossy ganache drip, raspberry, and gold leaf on a dark ceramic plate"
                    className="h-[74%] w-[74%] drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
                  >
                    <defs>
                      <linearGradient id="ganacheGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#6a1f1b" />
                        <stop offset="55%" stopColor="#4a1410" />
                        <stop offset="100%" stopColor="#260806" />
                      </linearGradient>
                      <linearGradient id="creamGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fff9f0" />
                        <stop offset="100%" stopColor="#e8dac6" />
                      </linearGradient>
                      <linearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#f5d48a" />
                        <stop offset="50%" stopColor="#d49b54" />
                        <stop offset="100%" stopColor="#9c6b27" />
                      </linearGradient>
                    </defs>
                    {/* Base plate shadow */}
                    <ellipse cx="130" cy="182" rx="92" ry="18" fill="#0d0907" opacity="0.7" />
                    {/* Sponge triangle back-top */}
                    <polygon points="48,96 206,66 218,108 48,118" fill={flavorObj.baseColor} />
                    {/* Cake front layers */}
                    <polygon points="48,114 218,104 218,124 48,136" fill="url(#creamGrad)" />
                    <polygon points="48,134 218,122 218,148 48,162" fill={flavorObj.baseColor} />
                    <polygon points="48,160 218,146 218,160 48,176" fill="url(#creamGrad)" />
                    <polygon points="48,174 218,158 218,180 48,194" fill={flavorObj.baseColor} opacity="0.92" />
                    {/* Glossy ganache top coat + drip */}
                    <path
                      d="M46,96 L208,64 Q220,76 218,102 C211,106 206,126 198,124 C190,122 186,104 178,106 C170,108 166,132 156,130 C148,128 144,108 134,110 C124,112 120,128 110,126 C100,124 96,108 86,110 C76,112 72,134 62,130 C54,127 50,112 46,110 Z"
                      fill="url(#ganacheGrad)"
                    />
                    {/* Subtle specular sheen on ganache */}
                    <path d="M68,94 Q130,78 192,70" stroke="#f3efe6" strokeWidth="2.5" strokeLinecap="round" opacity="0.28" fill="none" />
                    {/* Fresh glossy raspberry */}
                    <circle cx="144" cy="64" r="14" fill="#b8291e" />
                    <circle cx="139" cy="59" r="3.5" fill="#ff8f82" opacity="0.65" />
                    <circle cx="152" cy="70" r="11" fill="#8f1c16" />
                    {/* Gold leaf accent */}
                    <polygon points="154,48 172,42 178,56 160,61" fill="url(#goldLeaf)" opacity="0.92" />
                    {/* Cream rosette */}
                    <circle cx="118" cy="74" r="10" fill="#fff7ed" />
                    <circle cx="112" cy="70" r="6" fill="#f3e6d3" />
                    {/* Fine cocoa dusting specks */}
                    <circle cx="72" cy="196" r="2" fill="#d49b54" opacity="0.7" />
                    <circle cx="88" cy="200" r="1.5" fill="#d49b54" opacity="0.55" />
                    <circle cx="182" cy="194" r="2" fill="#d49b54" opacity="0.65" />
                  </svg>
                </div>
              </div>

              {/* Editorial tasting callout pills */}
              <div className="absolute -top-3 right-0 rounded-full border border-[#d49b54]/50 bg-[#faf7f1] px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#4a1410] shadow-md sm:-right-10">
                70% Couverture
              </div>
              <div className="absolute bottom-6 left-0 rounded-full border border-[#4a1410]/20 bg-[#4a1410] px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#f3efe6] shadow-md sm:-left-12">
                {flavorObj.shortLabel}
              </div>
            </motion.div>

            {/* Subtle stat strip */}
            <div className="mt-16 grid grid-cols-2 gap-8 border-t border-[#1e1916]/12 pt-10 md:grid-cols-4">
              {RESTAURANT_HIGHLIGHTS.map((stat) => (
                <div key={stat.label} className="reveal-item">
                  <p className="font-serif text-3xl font-bold text-[#4a1410] sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#5f5148]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 03 — Editorial Signature Menu */}
        <MenuSection />

        {/* SECTION 04 — Deep Burgundy Craft & Live Custom Cake Studio */}
        <section
          id="craft"
          className="relative scroll-mt-20 bg-[#3a0d0a] py-24 text-[#f3efe6] sm:py-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 left-4 hidden flex-col items-center gap-4 text-[#f3efe6]/40 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
              SECTION 04
            </span>
            <span className="h-10 w-px bg-[#f3efe6]/25" />
            <span className="font-serif text-sm font-semibold">04</span>
          </div>

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
            <div className="reveal-item flex flex-col gap-5 lg:col-span-6">
              {[
                {
                  num: "I",
                  title: "Artisan Pastry Kitchen",
                  desc: "Small-batch sponges, cultured butter lamination, and Belgian chocolate tempered before sunrise every day.",
                },
                {
                  num: "II",
                  title: "All-Day Comfort Dining",
                  desc: "Pair signature desserts with wood-fired sourdough flatbreads, burrata pasta, and single-origin espresso.",
                },
                {
                  num: "III",
                  title: "Bespoke Eggless Tiers",
                  desc: "Every flavour is available 100% eggless with personalized themes, edible gold leaf, and express delivery.",
                },
              ].map((pillar) => (
                <motion.div
                  key={pillar.num}
                  whileHover={{ x: 8 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="group flex items-start gap-6 rounded-2xl border border-[#f3efe6]/15 bg-[#290806]/55 p-6 backdrop-blur transition-colors hover:border-[#d49b54]/55"
                >
                  <span className="shrink-0 font-serif text-3xl font-bold text-[#d49b54]">
                    {pillar.num}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#f3efe6] group-hover:text-[#f5d48a]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#f3efe6]/72">
                      {pillar.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="reveal-item lg:col-span-6">
              <p className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#d49b54]">
                BESPOKE STUDIO
              </p>
              <h2 className="mt-4 font-serif text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                Commission your celebration tier.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#f3efe6]/75">
                Pick your signature flavour, slide to match your guest count,
                and lock your live estimate directly into our reservation desk.
              </p>

              <div className="mt-8 rounded-2xl border border-[#f3efe6]/18 bg-[#290806]/65 p-6 backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="cake-weight-slider"
                    className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#f3efe6]/80"
                  >
                    Weight:{" "}
                    <span className="text-[#d49b54]">{weightKg} kg</span> (
                    {estimatedServes})
                  </label>
                  <button
                    type="button"
                    onClick={() => setEggless((v) => !v)}
                    aria-pressed={eggless}
                    className={`rounded-full border px-3.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                      eggless
                        ? "border-[#d49b54] bg-[#d49b54] text-[#1e1916]"
                        : "border-[#f3efe6]/30 text-[#f3efe6]/80"
                    }`}
                  >
                    {eggless ? "Eggless (+₹120)" : "Classic Egg"}
                  </button>
                </div>

                <input
                  id="cake-weight-slider"
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.5}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-4 w-full accent-[#d49b54] cursor-pointer"
                />

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#f3efe6]/12 pt-5">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#f3efe6]/60">
                      {flavorObj.name}
                    </p>
                    <p className="mt-1 font-serif text-3xl font-bold text-[#f3efe6]">
                      {formatINR(estimatedPrice)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLockEstimate}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f3efe6] px-6 py-2.5 text-[11px] font-bold tracking-[0.2em] uppercase text-[#1e1916] transition-transform hover:scale-[1.03] hover:bg-white cursor-pointer"
                  >
                    RESERVE THIS TIER
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05 — Warm Cream Reservation & Custom Order Form */}
        <div className="relative bg-[#f3efe6]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 left-4 hidden flex-col items-center gap-4 text-[#1e1916]/40 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
              SECTION 05
            </span>
            <span className="h-10 w-px bg-[#1e1916]/25" />
            <span className="font-serif text-sm font-semibold">05</span>
          </div>
          <OrderFormSection />
        </div>
      </main>

      {/* Deep Oxblood Minimalist Footer */}
      <footer className="overflow-hidden bg-[#290806] text-[#f3efe6]">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-[#f3efe6]/12 pb-12 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#d49b54]">
                CAKE &amp; CAKE RESTAURANT
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#f3efe6]/70">
                Daily 9:00 AM – 10:30 PM · Artisan celebration cakes, flaky
                patisserie &amp; all-day gourmet dining.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="#showcase"
                className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#f3efe6]/80 hover:text-[#d49b54]"
              >
                Home
              </a>
              <a
                href="#menu"
                className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#f3efe6]/80 hover:text-[#d49b54]"
              >
                Menu
              </a>
              <a
                href="#craft"
                className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#f3efe6]/80 hover:text-[#d49b54]"
              >
                Craft
              </a>
              <a
                href="#reserve"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#f3efe6] px-5 py-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#1e1916] hover:bg-white"
              >
                Book a Table
              </a>
            </div>
          </div>

          <p
            aria-hidden="true"
            className="mt-8 select-none text-center font-serif text-5xl font-bold tracking-[0.08em] text-[#f3efe6]/[0.07] sm:text-8xl lg:text-[9rem]"
          >
            CAKE &amp; CAKE
          </p>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
