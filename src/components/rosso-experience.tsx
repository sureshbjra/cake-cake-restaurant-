"use client";

import { useEffect, useRef, useState } from "react";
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
import { ArrowRight, Pause, Play, Search, X } from "lucide-react";
import { MenuSection } from "@/components/menu-section";
import { Navbar } from "@/components/navbar";
import { OrderFormSection } from "@/components/order-form-section";
import { HERO_SLIDES, ROSSO_HIGHLIGHTS } from "@/data/rosso-data";
import { withBasePath } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

function EditorialHeroForkArtwork({ slideId }: { slideId: string }) {
  const accent =
    slideId === "truffle"
      ? "#d8a863"
      : slideId === "fire"
        ? "#c94c31"
        : "#d49b54";

  return (
    <div className="relative mx-auto flex h-[380px] w-full max-w-[440px] items-center justify-center sm:h-[460px] lg:h-[520px]">
      {/* Subtle warm radial glow behind visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(212,155,84,0.22)_0%,rgba(184,41,30,0.12)_45%,transparent_72%)] blur-2xl"
      />
      <svg
        viewBox="0 0 420 480"
        role="img"
        aria-label="Editorial illustration of a silver fork lifting twirled spaghetti with shrimp, fresh basil leaves, and falling crimson tomato sauce droplet"
        className="relative h-full w-full drop-shadow-[0_28px_46px_rgba(0,0,0,0.52)]"
      >
        <defs>
          <linearGradient id="silverFork" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f2eee9" />
            <stop offset="48%" stopColor="#b8b0a6" />
            <stop offset="100%" stopColor="#5e5750" />
          </linearGradient>
          <linearGradient id="sauceRed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cf3726" />
            <stop offset="100%" stopColor="#7a150e" />
          </linearGradient>
          <linearGradient id="shrimpGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff9f7c" />
            <stop offset="55%" stopColor="#d9532f" />
            <stop offset="100%" stopColor="#8c2315" />
          </linearGradient>
        </defs>

        {/* Silver fork descending from top right */}
        <g transform="rotate(-14 230 140)">
          <rect x="218" y="-30" width="16" height="190" rx="8" fill="url(#silverFork)" />
          <path
            d="M196 150 Q226 144 256 150 L256 232 Q256 244 246 244 L242 244 L242 178 L234 178 L234 244 L224 244 L224 178 L216 178 L216 244 L206 244 Q196 244 196 232 Z"
            fill="url(#silverFork)"
          />
        </g>

        {/* Glossy twirled pasta ribbons */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M148 258 C142 204, 286 196, 278 260 C272 316, 152 326, 148 258 Z"
            stroke={accent}
            strokeWidth="15"
          />
          <path
            d="M160 270 C158 218, 276 218, 266 274 C258 320, 166 322, 160 270 Z"
            stroke="#e8ba74"
            strokeWidth="11"
          />
          <path
            d="M170 250 C180 202, 262 202, 258 256"
            stroke="#b8291e"
            strokeWidth="8"
            opacity="0.88"
          />
          {/* Trailing strands */}
          <path d="M180 304 C174 340, 190 364, 182 396" stroke={accent} strokeWidth="9" />
          <path d="M214 312 C218 352, 202 380, 212 424" stroke="#e2aa5a" strokeWidth="10" />
          <path d="M242 300 C252 332, 236 356, 244 388" stroke={accent} strokeWidth="8" />
          <path d="M196 310 C188 338, 200 356, 196 376" stroke="#b8291e" strokeWidth="5" opacity="0.9" />
        </g>

        {/* Seared tiger shrimp nestled in the twirl */}
        <path
          d="M238 228 C278 212, 312 248, 294 288 C280 318, 242 312, 238 286 C234 268, 258 268, 264 276 C272 260, 260 242, 238 228 Z"
          fill="url(#shrimpGrad)"
        />
        <path
          d="M294 288 L314 302 L298 312 Z"
          fill="#8c2315"
        />

        {/* Fresh basil leaves */}
        <path
          d="M168 232 C122 222, 108 188, 132 178 C154 170, 178 198, 168 232 Z"
          fill="#4a6b2c"
        />
        <path
          d="M166 230 C148 212, 138 196, 134 182"
          stroke="#7ba24f"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M254 218 C276 184, 314 180, 316 202 C318 220, 286 230, 254 218 Z"
          fill="#3f5d24"
        />

        {/* Falling crimson tomato sauce droplets */}
        <path
          d="M214 434 C205 448, 204 462, 214 466 C224 462, 223 448, 214 434 Z"
          fill="url(#sauceRed)"
        />
        <circle cx="176" cy="412" r="5" fill="#b8291e" />
        <circle cx="248" cy="404" r="4" fill="#b8291e" opacity="0.88" />
      </svg>
    </div>
  );
}

function EditorialPlateArtwork() {
  return (
    <div className="relative mx-auto flex aspect-square max-w-[21rem] items-center justify-center sm:max-w-[26rem]">
      <div
        aria-hidden="true"
        className="absolute inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(30,25,22,0.28)_0%,transparent_72%)] blur-2xl translate-y-6"
      />
      <div className="relative flex h-full w-full items-center justify-center rounded-full border border-[#1e1916]/15 bg-[radial-gradient(circle_at_32%_28%,#38302b_0%,#1e1916_62%,#100d0b_100%)] shadow-[0_36px_80px_rgba(30,25,22,0.34)]">
        <div className="flex h-[74%] w-[74%] items-center justify-center rounded-full border border-[#f3efe6]/10 bg-[radial-gradient(circle_at_40%_36%,#2c241f_0%,#171310_80%)]">
          <svg
            viewBox="0 0 240 240"
            role="img"
            aria-label="Illustration of hand-rolled pasta nest plated in a dark matte ceramic bowl with basil and crimson sauce"
            className="h-[78%] w-[78%]"
          >
            <g fill="none" strokeLinecap="round">
              <circle cx="120" cy="122" r="64" stroke="#c89248" strokeWidth="14" />
              <circle cx="118" cy="120" r="52" stroke="#e4b76e" strokeWidth="11" />
              <circle cx="122" cy="118" r="38" stroke="#b8291e" strokeWidth="9" opacity="0.92" />
              <circle cx="120" cy="116" r="24" stroke="#e8be7a" strokeWidth="10" />
            </g>
            <path
              d="M118 96 C92 80, 96 52, 118 64 C132 72, 130 88, 118 96 Z"
              fill="#4a6b2c"
            />
            <path
              d="M132 104 C156 84, 178 96, 166 112 C158 122, 144 114, 132 104 Z"
              fill="#3d5a22"
            />
            <circle cx="102" cy="136" r="9" fill="#b8291e" />
            <circle cx="146" cy="138" r="7" fill="#cf3726" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function RossoExperience({
  hasHeroPhoto,
  hasPlatePhoto,
}: {
  hasHeroPhoto: boolean;
  hasPlatePhoto: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const signatureRef = useRef<HTMLElement>(null);
  const searchDialogRef = useRef<HTMLDialogElement>(null);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: plateProgress } = useScroll({
    target: signatureRef,
    offset: ["start end", "end start"],
  });
  const plateY = useTransform(plateProgress, [0, 1], [48, -48]);
  const plateScale = useTransform(plateProgress, [0, 0.5, 1], [0.94, 1.03, 0.96]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setIsAutoPaused(true);
    }
  }, []);

  useEffect(() => {
    if (isAutoPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isAutoPaused]);

  useEffect(() => {
    const dialog = searchDialogRef.current;
    if (!dialog) return;
    if (searchOpen && !dialog.open) dialog.showModal();
    if (!searchOpen && dialog.open) dialog.close();
  }, [searchOpen]);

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

  const slide = HERO_SLIDES[activeSlideIndex];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={containerRef} id="top" className="flex min-h-full flex-col">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[#d49b54]"
      />

      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      <main id="main-content" className="flex-1">
        {/* SECTION 01 — Deep Burgundy ROSSO Hero */}
        <section
          id="hero"
          className="relative flex min-h-[100svh] items-center overflow-hidden bg-[radial-gradient(circle_at_74%_44%,#621b15_0%,#4a1410_38%,#3a0d0a_74%,#290806_100%)] pt-24 pb-16 text-[#f3efe6]"
        >
          {/* Left rotated editorial rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 hidden -translate-y-1/2 flex-col items-center gap-4 text-[#f3efe6]/48 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.32em] uppercase">
              SECTION {slide.sectionCode}
            </span>
            <span className="h-12 w-px bg-[#f3efe6]/28" />
            <span className="font-serif text-sm font-semibold">
              {slide.sectionCode}
            </span>
          </div>

          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 sm:px-10 lg:grid-cols-12 lg:px-14">
            {/* Editorial Copy */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.34, ease: "easeOut" }}
                  className="flex flex-col items-start"
                >
                  <p className="hero-stagger text-[11px] font-semibold tracking-[0.34em] uppercase text-[#d49b54]">
                    {slide.eyebrow}
                  </p>

                  <h1
                    tabIndex={-1}
                    className="hero-stagger mt-5 font-serif text-5xl font-bold leading-[0.98] tracking-[-0.015em] text-[#f3efe6] sm:text-6xl lg:text-[4.9rem]"
                  >
                    {slide.headlineLine1}
                    <br />
                    {slide.headlineLine2}
                  </h1>

                  <p className="hero-stagger mt-6 max-w-md text-base leading-relaxed text-[#f3efe6]/78 sm:text-lg">
                    {slide.subcopy}
                  </p>

                  <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
                    <a
                      href={slide.ctaHref}
                      className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#f3efe6] px-8 py-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#1e1916] shadow-[0_12px_36px_rgba(0,0,0,0.28)] transition-transform hover:scale-[1.03] hover:bg-white active:scale-95"
                    >
                      {slide.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Hero Visual + Horizontal Slide Dots */}
            <div className="hero-stagger flex flex-col items-center lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.02, y: -10 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="w-full"
                >
                  {hasHeroPhoto ? (
                    <div className="relative mx-auto flex max-w-[460px] items-center justify-center">
                      <img
                        src={withBasePath("/images/rosso-hero.jpg")}
                        alt={slide.dishLabel}
                        className="mx-auto aspect-[3/4] max-h-[560px] w-full object-cover [mask-image:radial-gradient(ellipse_78%_80%_at_50%_48%,black_58%,transparent_100%)]"
                      />
                    </div>
                  ) : (
                    <EditorialHeroForkArtwork slideId={slide.id} />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Dish caption + Slide dots + Pause/Play */}
              <div className="mt-4 flex flex-col items-center gap-3">
                <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#f3efe6]/55">
                  {slide.dishLabel} · {slide.accentNote}
                </p>
                <div className="flex items-center gap-3">
                  <div
                    role="group"
                    aria-label="Hero showcase slides"
                    className="flex items-center gap-2"
                  >
                    {HERO_SLIDES.map((s, idx) => {
                      const active = idx === activeSlideIndex;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          aria-label={`View slide ${idx + 1}: ${s.eyebrow}`}
                          aria-pressed={active}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            active
                              ? "w-8 bg-[#f3efe6]"
                              : "w-2 bg-[#f3efe6]/35 hover:bg-[#f3efe6]/65"
                          }`}
                        />
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAutoPaused((p) => !p)}
                    aria-label={
                      isAutoPaused ? "Play slideshow" : "Pause slideshow"
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#f3efe6]/28 text-[#f3efe6]/80 hover:border-[#d49b54] hover:text-[#d49b54] cursor-pointer"
                  >
                    {isAutoPaused ? (
                      <Play className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02 — Warm Cream Scroll Transition ("YOU...") */}
        <section
          ref={signatureRef}
          id="signature"
          className="relative overflow-hidden bg-[#f3efe6] py-24 text-[#1e1916] sm:py-32"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 left-5 hidden flex-col items-center gap-4 text-[#1e1916]/40 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
              SECTION 02
            </span>
            <span className="h-10 w-px bg-[#1e1916]/25" />
            <span className="font-serif text-sm font-semibold">02</span>
          </div>

          <div className="mx-auto max-w-5xl px-6 text-center sm:px-10">
            <p className="reveal-item text-[11px] font-semibold tracking-[0.32em] uppercase text-[#4a1410]">
              THE TWIRL
            </p>
            <h2 className="reveal-item mt-4 font-serif text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              YOU TASTE
              <br />
              ITALY FIRST.
            </h2>
            <p className="reveal-item mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#5f5148]">
              Bronze-die pasta, slow-simmered San Marzano tomatoes, cold-pressed
              olive oil, and evenings built to linger around the table.
            </p>

            <motion.div
              style={{ y: plateY, scale: plateScale }}
              className="mx-auto mt-14 max-w-md"
            >
              {hasPlatePhoto ? (
                <img
                  src={withBasePath("/images/rosso-plate.jpg")}
                  alt="Artisanal truffle tagliatelle plated on matte dark charcoal ceramic bowl"
                  className="mx-auto aspect-square w-full object-cover [mask-image:radial-gradient(ellipse_78%_78%_at_50%_50%,black_62%,transparent_100%)]"
                />
              ) : (
                <EditorialPlateArtwork />
              )}
            </motion.div>

            <div className="mt-16 grid grid-cols-2 gap-8 border-t border-[#1e1916]/12 pt-10 md:grid-cols-4">
              {ROSSO_HIGHLIGHTS.map((stat) => (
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

        {/* SECTION 03 — Editorial Fine-Dining Menu */}
        <MenuSection
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery("")}
        />

        {/* SECTION 04 — Reservations */}
        <OrderFormSection />
      </main>

      {/* Deep Oxblood Minimalist Footer */}
      <footer className="overflow-hidden bg-[#290806] text-[#f3efe6]">
        <div className="mx-auto max-w-7xl px-6 pt-16 pb-10 sm:px-10 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-[#f3efe6]/12 pb-12 sm:flex-row sm:items-end">
            <div>
              <p className="font-serif text-2xl font-bold tracking-[0.08em]">
                ROSSO
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#f3efe6]/68">
                Italian restaurant &amp; fine dining · Tue – Sun, 12:30 PM –
                11:00 PM.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-7">
              <a
                href="#hero"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f3efe6]/80 hover:text-[#d49b54]"
              >
                Home
              </a>
              <a
                href="#signature"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f3efe6]/80 hover:text-[#d49b54]"
              >
                Story
              </a>
              <a
                href="#menu"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f3efe6]/80 hover:text-[#d49b54]"
              >
                Menu
              </a>
              <a
                href="#reserve"
                className="inline-flex min-h-10 items-center rounded-full bg-[#f3efe6] px-6 py-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#1e1916] hover:bg-white"
              >
                Book a Table
              </a>
            </div>
          </div>
          <p
            aria-hidden="true"
            className="mt-8 select-none text-center font-serif text-6xl font-bold tracking-[0.18em] text-[#f3efe6]/[0.06] sm:text-9xl"
          >
            ROSSO
          </p>
        </div>
      </footer>

      {/* Native <dialog> search overlay wired to navbar Search pill */}
      <dialog
        ref={searchDialogRef}
        aria-labelledby="search-menu-title"
        onCancel={(e) => {
          e.preventDefault();
          setSearchOpen(false);
        }}
        onClick={(e) => {
          if (e.target === searchDialogRef.current) setSearchOpen(false);
        }}
        className="m-auto w-[min(92vw,520px)] rounded-2xl border border-[#1e1916]/15 bg-[#f3efe6] p-6 text-[#1e1916] shadow-2xl backdrop:bg-[#290806]/65 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <h2 id="search-menu-title" className="font-serif text-2xl font-semibold">
            Search the Menu
          </h2>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1e1916]/20 hover:bg-[#ede6d8] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <search>
          <form onSubmit={handleSearchSubmit} className="mt-5 flex flex-col gap-4">
            <label htmlFor="menu-search-input" className="text-xs font-semibold tracking-[0.16em] uppercase text-[#5f5148]">
              Dish, ingredient, or course
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#5f5148]"
                aria-hidden="true"
              />
              <input
                id="menu-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Try truffle, burrata, shrimp, tiramisu..."
                autoFocus
                className="min-h-12 w-full rounded-full border border-[#1e1916]/25 bg-[#faf7f1] pr-4 pl-11 text-base text-[#1e1916]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchOpen(false);
                }}
                className="min-h-10 rounded-full px-5 text-xs font-semibold tracking-[0.16em] uppercase text-[#5f5148] hover:bg-[#ede6d8] cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                className="min-h-10 rounded-full bg-[#4a1410] px-6 text-xs font-semibold tracking-[0.16em] uppercase text-[#f3efe6] hover:bg-[#3a0d0a] cursor-pointer"
              >
                Find Dishes
              </button>
            </div>
          </form>
        </search>
      </dialog>
    </div>
  );
}
