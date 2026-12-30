"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight, Pause, Play, Search, X } from "lucide-react";
import { MenuSection } from "@/components/menu-section";
import { Navbar, type NavbarTone } from "@/components/navbar";
import { OrderFormSection } from "@/components/order-form-section";
import { HERO_SLIDES, ROSSO_HIGHLIGHTS } from "@/data/rosso-data";
import { withBasePath } from "@/lib/utils";

const SCROLL_DOTS = [
  { id: "hero", label: "01 · The Twirl" },
  { id: "ballet", label: "02 · The Ingredient Ballet" },
  { id: "masterpiece", label: "03 · The Masterpiece" },
  { id: "menu", label: "04 · The Menu" },
  { id: "reserve", label: "05 · Reservations" },
];

const CALLOUTS = [
  {
    id: "prawn-left",
    title: "Wild Tiger Prawn",
    note: "Charred in garlic butter",
    positionClass: "top-[16%] left-[2%] sm:left-[4%]",
    align: "left" as const,
    lineClass: "left-full top-1/2 ml-3 w-12 sm:w-24 origin-left",
    range: [0.3, 0.44] as const,
  },
  {
    id: "mussels-left",
    title: "Black Mussels",
    note: "Steamed with white wine",
    positionClass: "top-[44%] left-[0%] sm:left-[2%]",
    align: "left" as const,
    lineClass: "left-full top-1/2 ml-3 w-10 sm:w-20 origin-left",
    range: [0.38, 0.52] as const,
  },
  {
    id: "tomato-left",
    title: "San Marzano",
    note: "Sun-ripened tomato confit",
    positionClass: "bottom-[22%] left-[2%] sm:left-[4%]",
    align: "left" as const,
    lineClass: "left-full top-1/2 ml-3 w-12 sm:w-24 origin-left",
    range: [0.46, 0.6] as const,
  },
  {
    id: "mussels-right",
    title: "Sea Brine",
    note: "Fresh morning catch",
    positionClass: "top-[24%] right-[1%] sm:right-[4%]",
    align: "right" as const,
    lineClass: "right-full top-1/2 mr-3 w-12 sm:w-24 origin-right",
    range: [0.36, 0.5] as const,
  },
  {
    id: "basil-right",
    title: "Sweet Basil",
    note: "Genovese torn to order",
    positionClass: "bottom-[30%] right-[2%] sm:right-[4%]",
    align: "right" as const,
    lineClass: "right-full top-1/2 mr-3 w-10 sm:w-22 origin-right",
    range: [0.48, 0.62] as const,
  },
];

function BalletCallout({
  callout,
  progress,
}: {
  callout: (typeof CALLOUTS)[number];
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const opacity = useTransform(
    progress,
    [callout.range[0], callout.range[1], 0.94, 1],
    [0, 1, 1, 0.4]
  );
  const x = useTransform(
    progress,
    [callout.range[0], callout.range[1]],
    [callout.align === "left" ? -18 : 18, 0]
  );
  const lineScale = useTransform(
    progress,
    [callout.range[0], callout.range[1]],
    [0, 1]
  );

  return (
    <motion.div
      style={{ opacity, x }}
      className={`pointer-events-none absolute z-20 hidden max-w-[175px] md:block ${callout.positionClass} ${
        callout.align === "right" ? "text-right" : "text-left"
      }`}
    >
      <div className="relative">
        <p className="font-serif text-sm italic font-semibold text-[#5d1c12] lg:text-base">
          {callout.title}
        </p>
        <p className="mt-0.5 text-[11px] text-[#5f4f47]">{callout.note}</p>
        <motion.span
          style={{ scaleX: lineScale }}
          className={`absolute block h-px bg-[#5d1c12]/55 ${callout.lineClass}`}
        />
      </div>
    </motion.div>
  );
}

export function RossoExperience({
  hasHeroPhoto,
  hasBalletPhoto,
  hasMasterpiecePhoto,
}: {
  hasHeroPhoto: boolean;
  hasBalletPhoto: boolean;
  hasMasterpiecePhoto: boolean;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const balletRef = useRef<HTMLElement>(null);
  const masterpieceRef = useRef<HTMLElement>(null);
  const searchDialogRef = useRef<HTMLDialogElement>(null);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [navTone, setNavTone] = useState<NavbarTone>("burgundy");
  const [chapterLabel, setChapterLabel] = useState<string | null>(null);
  const [activeDot, setActiveDot] = useState<string>("hero");

  // Global scroll progress bar (top golden hairline)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  // ACT 1: Hero → Sauce drip stretching down into rising cream section
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, -75]);
  const heroCopyOpacity = useTransform(heroScroll, [0, 0.72], [1, 0]);
  const forkY = useTransform(heroScroll, [0, 1], [0, -60]);
  const forkScale = useTransform(heroScroll, [0, 1], [1, 1.07]);
  const dripScaleY = useTransform(heroScroll, [0.05, 0.85], [0.1, 1]);
  const dripOpacity = useTransform(heroScroll, [0.02, 0.2, 0.9], [0, 1, 0.85]);

  // ACT 2: Sticky Ingredient Ballet S-spiral + callouts
  const { scrollYProgress: balletScroll } = useScroll({
    target: balletRef,
    offset: ["start start", "end end"],
  });
  const balletHeadingY = useTransform(balletScroll, [0, 0.35, 0.75], [40, 0, -90]);
  const balletHeadingOpacity = useTransform(
    balletScroll,
    [0, 0.16, 0.56, 0.78],
    [0.2, 1, 1, 0]
  );
  const spiralY = useTransform(balletScroll, [0, 0.5, 1], [-120, 0, 120]);
  const spiralScale = useTransform(balletScroll, [0, 0.48, 1], [0.84, 1.05, 0.9]);
  const spiralRotate = useTransform(balletScroll, [0, 0.5, 1], [-5, 0, 4]);
  const balletChapterOpacity = useTransform(
    balletScroll,
    [0.32, 0.48, 0.92, 1],
    [0, 1, 1, 0.2]
  );

  // ACT 3: Sticky Masterpiece plating drop + garnish settle
  const { scrollYProgress: plateScroll } = useScroll({
    target: masterpieceRef,
    offset: ["start end", "center center"],
  });
  const plateHeadingY = useTransform(plateScroll, [0, 0.7, 1], [50, 0, 0]);
  const plateHeadingOpacity = useTransform(plateScroll, [0.1, 0.65], [0, 1]);
  const plateDropY = useTransform(plateScroll, [0.05, 0.85], [-110, 0]);
  const plateDropScale = useTransform(plateScroll, [0.05, 0.85], [1.12, 1]);
  const plateCtaOpacity = useTransform(plateScroll, [0.55, 0.95], [0, 1]);
  const plateCtaY = useTransform(plateScroll, [0.55, 0.95], [24, 0]);

  // Switch navbar tone, chapter label, and right-edge scroll dots cleanly
  useMotionValueEvent(scrollYProgress, "change", () => {
    const vh = window.innerHeight || 800;
    const heroRect = heroRef.current?.getBoundingClientRect();
    const balletRect = balletRef.current?.getBoundingClientRect();
    const masterRect = masterpieceRef.current?.getBoundingClientRect();
    const menuEl = document.getElementById("menu")?.getBoundingClientRect();
    const reserveEl = document.getElementById("reserve")?.getBoundingClientRect();

    if (reserveEl && reserveEl.top < vh * 0.45) {
      setNavTone("cream");
      setChapterLabel("RESERVATIONS");
      setActiveDot("reserve");
    } else if (menuEl && menuEl.top < vh * 0.45) {
      setNavTone("cream");
      setChapterLabel("THE MENU");
      setActiveDot("menu");
    } else if (masterRect && masterRect.top < vh * 0.48) {
      setNavTone("cream");
      setChapterLabel("THE MASTERPIECE");
      setActiveDot("masterpiece");
    } else if (balletRect && balletRect.top < vh * 0.25) {
      setNavTone("cream");
      setChapterLabel("THE INGREDIENT BALLET");
      setActiveDot("ballet");
    } else if (heroRect && heroRect.bottom > vh * 0.35) {
      setNavTone("burgundy");
      setChapterLabel(null);
      setActiveDot("hero");
    } else {
      setNavTone("burgundy");
      setChapterLabel(null);
      setActiveDot("ballet");
    }
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) setIsAutoPaused(true);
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

  const slide = HERO_SLIDES[activeSlideIndex];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div id="top" className="flex min-h-full flex-col bg-[#f5f0e1]">
      {/* Thin golden global scroll progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[#d49b54]"
      />

      <Navbar
        tone={navTone}
        chapterLabel={chapterLabel}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Right-edge vertical scroll progress dots (matches ROSSO 0:00 → 0:07) */}
      <nav
        aria-label="Section progress"
        className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 sm:right-6 md:flex"
      >
        {SCROLL_DOTS.map((dot) => {
          const active = activeDot === dot.id;
          return (
            <a
              key={dot.id}
              href={`#${dot.id}`}
              aria-label={`Jump to ${dot.label}`}
              className={`rounded-full transition-all duration-300 ${
                active
                  ? navTone === "burgundy"
                    ? "h-6 w-2 bg-[#f5f0e1]"
                    : "h-6 w-2 bg-[#5d1c12]"
                  : navTone === "burgundy"
                    ? "h-2 w-2 bg-[#f5f0e1]/38 hover:bg-[#f5f0e1]/75"
                    : "h-2 w-2 bg-[#5d1c12]/30 hover:bg-[#5d1c12]/70"
              }`}
            />
          );
        })}
      </nav>

      <main id="main-content" className="flex-1">
        {/* ACT 1 (0:00–0:02) — Deep Burgundy Hero + Stretching Sauce Drip */}
        <section
          ref={heroRef}
          id="hero"
          className="relative flex min-h-[104svh] items-center overflow-hidden bg-[radial-gradient(circle_at_72%_44%,#702418_0%,#5d1c12_38%,#46130b_76%,#2c0905_100%)] pt-24 pb-20 text-[#f5f0e1]"
        >
          {/* Left vertical rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 hidden -translate-y-1/2 flex-col items-center gap-4 text-[#f5f0e1]/50 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.32em] uppercase">
              SECTION 01
            </span>
            <span className="h-12 w-px bg-[#f5f0e1]/30" />
            <span className="font-serif text-sm font-semibold">01</span>
          </div>

          <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-6 sm:px-10 lg:grid-cols-12 lg:px-14">
            <motion.div
              style={{ y: heroCopyY, opacity: heroCopyOpacity }}
              className="lg:col-span-6"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="flex flex-col items-start"
                >
                  <p className="text-[11px] font-semibold tracking-[0.34em] uppercase text-[#d49b54]">
                    {slide.eyebrow}
                  </p>
                  <h1
                    tabIndex={-1}
                    className="mt-5 font-serif text-5xl font-bold leading-[0.96] tracking-[-0.015em] text-[#f5f0e1] sm:text-6xl lg:text-[5rem]"
                  >
                    {slide.headlineLine1}
                    <br />
                    {slide.headlineLine2}
                  </h1>
                  <p className="mt-6 max-w-md text-base leading-relaxed text-[#f5f0e1]/80 sm:text-lg">
                    {slide.subcopy}
                  </p>
                  <a
                    href={slide.ctaHref}
                    className="mt-9 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#f5f0e1] px-8 py-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#2b1b17] shadow-[0_14px_38px_rgba(0,0,0,0.3)] transition-transform hover:scale-[1.03] hover:bg-white active:scale-95"
                  >
                    {slide.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Right: Seamless Silver Fork Twirl + Stretching Sauce Drip */}
            <div className="relative flex flex-col items-center lg:col-span-6">
              <motion.div
                style={{ y: forkY, scale: forkScale }}
                className="relative w-full max-w-[460px]"
              >
                {hasHeroPhoto && (
                  <img
                    src={withBasePath("/images/rosso-hero.jpg")}
                    alt="Silver fork twirling glossy marinara spaghetti with seared tiger prawn, basil leaf, and falling crimson sauce droplet"
                    className="mx-auto aspect-[3/4] max-h-[540px] w-full object-cover [mask-image:radial-gradient(ellipse_78%_80%_at_50%_46%,black_60%,transparent_100%)]"
                  />
                )}
              </motion.div>

              {/* Hero dots + Pause/Play */}
              <div className="mt-2 flex items-center gap-3">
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
                            ? "w-8 bg-[#f5f0e1]"
                            : "w-2 bg-[#f5f0e1]/35 hover:bg-[#f5f0e1]/70"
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#f5f0e1]/28 text-[#f5f0e1]/85 hover:border-[#d49b54] hover:text-[#d49b54] cursor-pointer"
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

          {/* Animated vertical crimson sauce strand stretching across the Hero→Cream boundary on scroll */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: dripScaleY, opacity: dripOpacity }}
            className="pointer-events-none absolute right-[24%] bottom-0 z-20 hidden h-44 w-2.5 origin-top rounded-b-full bg-gradient-to-b from-[#b82a1e] via-[#a31d14] to-[#7c120b] shadow-[0_6px_18px_rgba(184,42,30,0.45)] lg:block"
          />

          {/* Scroll indicator cue */}
          <a
            href="#ballet"
            className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 text-[10px] font-semibold tracking-[0.26em] uppercase text-[#f5f0e1]/65 hover:text-[#f5f0e1]"
          >
            Scroll to twirl
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
          </a>

          {/* Slight cream horizon peeking at the bottom edge (0:00 frame!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 rounded-t-[2rem] bg-[#f5f0e1]"
          />
        </section>

        {/* ACT 2 (0:03–0:04) — Sticky "THE INGREDIENT BALLET" Scrollytelling Stage */}
        <section
          ref={balletRef}
          id="ballet"
          className="relative min-h-[210vh] bg-[#f5f0e1] text-[#2b1b17]"
        >
          <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-16">
            {/* Left vertical rail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-5 hidden -translate-y-1/2 flex-col items-center gap-4 text-[#2b1b17]/40 xl:flex"
            >
              <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
                SECTION 02
              </span>
              <span className="h-12 w-px bg-[#2b1b17]/25" />
              <span className="font-serif text-sm font-semibold">02</span>
            </div>

            <div className="relative mx-auto flex h-full w-full max-w-6xl items-center justify-center px-6 sm:px-10">
              {/* Upper-left editorial headline ("A LITTLE BIT OF EVERYTHING.") */}
              <motion.div
                style={{ y: balletHeadingY, opacity: balletHeadingOpacity }}
                className="pointer-events-none absolute top-10 left-6 z-20 sm:top-16 sm:left-10"
              >
                <p className="text-[10px] font-semibold tracking-[0.32em] uppercase text-[#5d1c12]">
                  THE TWIRL
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
                  A LITTLE BIT OF
                  <br />
                  EVERYTHING.
                </h2>
              </motion.div>

              {/* Bottom-left subtle chapter label appearing once callouts lock in */}
              <motion.p
                style={{ opacity: balletChapterOpacity }}
                className="pointer-events-none absolute bottom-10 left-6 z-20 hidden text-[10px] font-semibold tracking-[0.32em] uppercase text-[#5d1c12] sm:block sm:left-10"
              >
                The Ingredient Ballet · Hoverless Scroll Anatomy
              </motion.p>

              {/* Central Exploding Spaghetti S-Spiral with scroll-linked descent & rotation */}
              <motion.div
                style={{ y: spiralY, scale: spiralScale, rotate: spiralRotate }}
                className="relative z-10 flex h-[72svh] w-full max-w-[460px] items-center justify-center will-change-transform"
              >
                {hasBalletPhoto && (
                  <img
                    src={withBasePath("/images/rosso-ballet.jpg")}
                    alt="Exploding vertical S-spiral of marinara spaghetti with floating tiger prawns, open black mussels, cherry tomatoes, and fresh basil leaves"
                    className="h-full w-auto object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_85%_88%_at_50%_50%,black_72%,transparent_100%)]"
                  />
                )}
              </motion.div>

              {/* Hairline leader lines & italic ingredient callouts revealed on scroll */}
              {CALLOUTS.map((callout) => (
                <BalletCallout
                  key={callout.id}
                  callout={callout}
                  progress={balletScroll}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ACT 3 (0:05–0:07) — "THE MASTERPIECE" Mid-Air Plating Drop */}
        <section
          ref={masterpieceRef}
          id="masterpiece"
          className="relative flex min-h-[108svh] items-center overflow-hidden border-t border-[#2b1b17]/10 bg-[#f5f0e1] py-24 text-[#2b1b17]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 left-5 hidden -translate-y-0 flex-col items-center gap-4 text-[#2b1b17]/40 xl:flex"
          >
            <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
              SECTION 03
            </span>
            <span className="h-12 w-px bg-[#2b1b17]/25" />
            <span className="font-serif text-sm font-semibold">03</span>
          </div>

          <div className="mx-auto flex max-w-5xl flex-col items-center px-6 text-center sm:px-10">
            <motion.div
              style={{ y: plateHeadingY, opacity: plateHeadingOpacity }}
            >
              <p className="font-serif text-lg font-semibold text-[#5d1c12]/70">
                03
              </p>
              <p className="mt-2 text-[11px] font-semibold tracking-[0.34em] uppercase text-[#5d1c12]">
                THE MASTERPIECE
              </p>
              <h2 className="mt-4 font-serif text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                YOUR TABLE IS
                <br />
                WAITING.
              </h2>
            </motion.div>

            {/* Cinematic Plating Drop onto wide white ceramic plate */}
            <motion.div
              style={{ y: plateDropY, scale: plateDropScale }}
              className="relative mt-8 w-full max-w-xl will-change-transform"
            >
              {hasMasterpiecePhoto && (
                <img
                  src={withBasePath("/images/rosso-masterpiece.jpg")}
                  alt="Plated marinara spaghetti topped with seared tiger prawn and basil, flanked by open black mussels and cherry tomatoes on white ceramic plate"
                  className="mx-auto aspect-[4/3] w-full object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_88%_88%_at_50%_50%,black_75%,transparent_100%)]"
                />
              )}
            </motion.div>

            <motion.div
              style={{ opacity: plateCtaOpacity, y: plateCtaY }}
              className="mt-8"
            >
              <a
                href="#reserve"
                className="inline-flex min-h-12 items-center gap-3 rounded-full border border-[#2b1b17] bg-transparent px-9 py-3 text-[11px] font-bold tracking-[0.22em] uppercase text-[#2b1b17] transition-all hover:bg-[#5d1c12] hover:border-[#5d1c12] hover:text-[#f5f0e1]"
              >
                BOOK A TABLE
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </motion.div>

            <div className="mt-16 grid w-full grid-cols-2 gap-8 border-t border-[#2b1b17]/12 pt-10 md:grid-cols-4">
              {ROSSO_HIGHLIGHTS.map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-3xl font-bold text-[#5d1c12] sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#5f4f47]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 04 — Editorial Menu */}
        <MenuSection
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery("")}
        />

        {/* SECTION 05 — Reservations */}
        <OrderFormSection />
      </main>

      {/* Deep Oxblood Minimalist Footer */}
      <footer className="overflow-hidden bg-[#2c0905] text-[#f5f0e1]">
        <div className="mx-auto max-w-7xl px-6 pt-16 pb-10 sm:px-10 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-[#f5f0e1]/12 pb-12 sm:flex-row sm:items-end">
            <div>
              <p className="font-serif text-2xl font-bold tracking-[0.08em]">
                ROSSO
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#f5f0e1]/68">
                Italian restaurant &amp; fine dining · Tue – Sun, 12:30 PM –
                11:00 PM.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-7">
              <a
                href="#hero"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f5f0e1]/80 hover:text-[#d49b54]"
              >
                Home
              </a>
              <a
                href="#ballet"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f5f0e1]/80 hover:text-[#d49b54]"
              >
                The Ballet
              </a>
              <a
                href="#masterpiece"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f5f0e1]/80 hover:text-[#d49b54]"
              >
                Masterpiece
              </a>
              <a
                href="#menu"
                className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#f5f0e1]/80 hover:text-[#d49b54]"
              >
                Menu
              </a>
              <a
                href="#reserve"
                className="inline-flex min-h-10 items-center rounded-full bg-[#f5f0e1] px-6 py-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#2b1b17] hover:bg-white"
              >
                Book a Table
              </a>
            </div>
          </div>
          <p
            aria-hidden="true"
            className="mt-8 select-none text-center font-serif text-6xl font-bold tracking-[0.18em] text-[#f5f0e1]/[0.06] sm:text-9xl"
          >
            ROSSO
          </p>
        </div>
      </footer>

      {/* Native <dialog> search overlay */}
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
        className="m-auto w-[min(92vw,520px)] rounded-2xl border border-[#2b1b17]/15 bg-[#f5f0e1] p-6 text-[#2b1b17] shadow-2xl backdrop:bg-[#2c0905]/65 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <h2 id="search-menu-title" className="font-serif text-2xl font-semibold">
            Search the Menu
          </h2>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2b1b17]/20 hover:bg-[#e8e0cc] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <search>
          <form onSubmit={handleSearchSubmit} className="mt-5 flex flex-col gap-4">
            <label
              htmlFor="menu-search-input"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#5f4f47]"
            >
              Dish, ingredient, or course
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#5f4f47]"
                aria-hidden="true"
              />
              <input
                id="menu-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Try truffle, burrata, shrimp, tiramisu..."
                autoFocus
                className="min-h-12 w-full rounded-full border border-[#2b1b17]/25 bg-[#faf6eb] pr-4 pl-11 text-base text-[#2b1b17]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchOpen(false);
                }}
                className="min-h-10 rounded-full px-5 text-xs font-semibold tracking-[0.16em] uppercase text-[#5f4f47] hover:bg-[#e8e0cc] cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                className="min-h-10 rounded-full bg-[#5d1c12] px-6 text-xs font-semibold tracking-[0.16em] uppercase text-[#f5f0e1] hover:bg-[#46130b] cursor-pointer"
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
