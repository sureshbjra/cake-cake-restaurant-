"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ChefHat,
  Flame,
  Heart,
  Layers,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { CakeCanvasWrapper } from "@/components/cake-canvas-wrapper";
import { CartDrawer } from "@/components/cart-drawer";
import { MenuSection } from "@/components/menu-section";
import { Navbar } from "@/components/navbar";
import { OrderFormSection } from "@/components/order-form-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CAKE_FLAVORS, RESTAURANT_HIGHLIGHTS } from "@/data/bakery-data";
import { formatINR } from "@/lib/utils";
import { useBakeryStore } from "@/store/use-bakery-store";

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_ITEMS = [
  "Belgian Couverture",
  "100% Eggless Options",
  "Custom Wedding Tiers",
  "Wood-Fired Sourdough",
  "Specialty Espresso",
  "Hand-Painted Macarons",
  "24-Hour Celebration Preorder",
];

export function BakeryExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const [weightKg, setWeightKg] = useState<number>(1.5);
  const [eggless, setEggless] = useState<boolean>(true);

  const activeFlavor = useBakeryStore((s) => s.activeFlavor);
  const setActiveFlavor = useBakeryStore((s) => s.setActiveFlavor);
  const isExploded = useBakeryStore((s) => s.isExploded);
  const toggleExploded = useBakeryStore((s) => s.toggleExploded);
  const candlesLit = useBakeryStore((s) => s.candlesLit);
  const toggleCandlesLit = useBakeryStore((s) => s.toggleCandlesLit);
  const setSelectedCakeForForm = useBakeryStore(
    (s) => s.setSelectedCakeForForm
  );

  // Scroll progress ribbon
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  // Hero scroll parallax
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const canvasY = useTransform(heroProgress, [0, 1], [0, 48]);
  const copyY = useTransform(heroProgress, [0, 1], [0, 22]);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-item").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          scale: 0.98,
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

      gsap.to(".artisan-marquee-track", {
        xPercent: -50,
        duration: 24,
        ease: "none",
        repeat: -1,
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
      {/* Scroll progress golden ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-primary via-accent to-primary"
      />

      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero + Interactive 3D Cake */}
        <section
          ref={heroSectionRef}
          id="showcase"
          className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-[#fffaf4] via-[#fff2e4] to-background"
        >
          {/* Decorative soft blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:px-8">
            <motion.div
              style={{ y: copyY }}
              className="flex flex-col items-start gap-5"
            >
              <Badge variant="gold" className="hero-stagger">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Freshly Baked Daily · Interactive 3D Studio
              </Badge>

              <h1
                tabIndex={-1}
                className="hero-stagger font-serif text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
              >
                Every slice turns a meal into a{" "}
                <span className="text-primary">celebration.</span>
              </h1>

              <p className="hero-stagger max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Spin our 3-tier cake in 360°,{" "}
                <strong>explode its sponge &amp; cream layers</strong>, blow out
                the candles, and customize your price live below.
              </p>

              {/* Flavor switcher synced to the 3D cake via Zustand */}
              <div className="hero-stagger w-full">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  1. Choose flavour (live 3D colour morph)
                </p>
                <div className="flex flex-wrap gap-2">
                  {CAKE_FLAVORS.map((flavor) => {
                    const selected = activeFlavor === flavor.id;
                    return (
                      <motion.button
                        key={flavor.id}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveFlavor(flavor.id)}
                        aria-pressed={selected}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-border bg-card text-foreground hover:bg-muted"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-white/70"
                          style={{ backgroundColor: flavor.swatchHex }}
                          aria-hidden="true"
                        />
                        {flavor.shortLabel}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive live price & weight estimator card */}
              <div className="hero-stagger w-full rounded-2xl border border-border bg-card/90 p-4 shadow-sm backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="cake-weight-slider"
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    2. Cake weight:{" "}
                    <span className="text-foreground">{weightKg} kg</span> (
                    {estimatedServes})
                  </label>
                  <button
                    type="button"
                    onClick={() => setEggless((v) => !v)}
                    aria-pressed={eggless}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      eggless
                        ? "bg-[#e3f3e6] text-[#1f6231]"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {eggless ? "✓ Eggless (+₹120)" : "Classic Egg"}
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
                  className="mt-3 w-full accent-[#b83354] cursor-pointer"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Live estimate
                    </p>
                    <p className="font-serif text-2xl font-bold text-primary">
                      {formatINR(estimatedPrice)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleExploded}
                      aria-pressed={isExploded}
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      {isExploded ? "Stack" : "Layers"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleCandlesLit}
                      aria-pressed={candlesLit}
                    >
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      {candlesLit ? "Blow Out" : "Light"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="hero-stagger flex flex-wrap gap-3 pt-1">
                <Button size="lg" onClick={handleLockEstimate}>
                  Order This Custom Cake
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <a
                  href="#menu"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-8 py-3 text-base font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Explore Menu
                </a>
              </div>
            </motion.div>

            <motion.div style={{ y: canvasY }} className="hero-stagger">
              <CakeCanvasWrapper />
            </motion.div>
          </div>
        </section>

        {/* Continuous horizontal marquee ribbon */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-border/60 bg-[#241610] py-3 text-[#f5e6d7]"
        >
          <div className="artisan-marquee-track flex w-max gap-10 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em]">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Highlight Counters */}
        <section className="border-b border-border/60 bg-card/60">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
            {RESTAURANT_HIGHLIGHTS.map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ scale: 1.06 }}
                className="reveal-item rounded-2xl p-3 text-center transition-colors hover:bg-secondary/50"
              >
                <p className="font-serif text-3xl font-bold text-primary sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Signature Menu with 3D tilt cards */}
        <MenuSection />

        {/* Our Craft / Story */}
        <section
          id="story"
          className="scroll-mt-20 border-y border-border/70 bg-secondary/40"
        >
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="reveal-item mx-auto max-w-2xl text-center">
              <Badge variant="default" className="mb-4">
                The Cake &amp; Cake Promise
              </Badge>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Patisserie artistry meets neighborhood dining
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: ChefHat,
                  title: "Artisan Pastry Kitchen",
                  body: "Small-batch sponges, cultured butter lamination, and Belgian chocolate tempered fresh every morning.",
                },
                {
                  icon: UtensilsCrossed,
                  title: "All-Day Comfort Dining",
                  body: "Pair your dessert with wood-fired sourdough flatbreads, burrata pasta, and specialty single-origin coffee.",
                },
                {
                  icon: Heart,
                  title: "Custom Eggless Creations",
                  body: "Every signature flavour can be crafted eggless with personalized themes, toppers, and same-week delivery.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <motion.div
                  key={title}
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className="reveal-item"
                >
                  <Card className="h-full transition-shadow hover:shadow-[0_18px_40px_rgba(36,22,16,0.1)]">
                    <CardContent className="p-7">
                      <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <h3 className="font-serif text-xl font-semibold text-foreground">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {body}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Booking & Custom Cake Form */}
        <OrderFormSection />
      </main>

      <footer className="border-t border-border bg-[#241610] text-[#f5e9de]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-serif text-xl font-bold">
              Cake &amp; Cake Restaurant
            </p>
            <p className="mt-1 text-sm text-[#ccb8a9]">
              Artisan patisserie, celebration cakes &amp; warm dining.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#showcase" className="text-sm hover:text-white">
              3D Showcase
            </a>
            <a href="#menu" className="text-sm hover:text-white">
              Menu
            </a>
            <a href="#reserve" className="text-sm hover:text-white">
              Reserve
            </a>
            <Button
              variant="accent"
              size="sm"
              onClick={() =>
                document
                  .getElementById("reserve")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Book a Table
            </Button>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
