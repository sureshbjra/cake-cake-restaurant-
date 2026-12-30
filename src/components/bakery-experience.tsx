"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ChefHat, Heart, Sparkles, UtensilsCrossed } from "lucide-react";
import { CakeCanvasWrapper } from "@/components/cake-canvas-wrapper";
import { CartDrawer } from "@/components/cart-drawer";
import { MenuSection } from "@/components/menu-section";
import { Navbar } from "@/components/navbar";
import { OrderFormSection } from "@/components/order-form-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CAKE_FLAVORS, RESTAURANT_HIGHLIGHTS } from "@/data/bakery-data";
import { useBakeryStore } from "@/store/use-bakery-store";

gsap.registerPlugin(ScrollTrigger);

export function BakeryExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeFlavor = useBakeryStore((s) => s.activeFlavor);
  const setActiveFlavor = useBakeryStore((s) => s.setActiveFlavor);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-item").forEach((el) => {
        gsap.from(el, {
          y: 24,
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

  return (
    <div ref={containerRef} id="top" className="flex min-h-full flex-col">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero + Interactive 3D Cake */}
        <section
          id="showcase"
          className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-[#fffaf4] via-[#fff4e8] to-background"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
            <div className="flex flex-col items-start gap-6">
              <Badge variant="gold" className="hero-stagger">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Freshly Baked Daily · Interactive 3D Preview
              </Badge>

              <h1
                tabIndex={-1}
                className="hero-stagger font-serif text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
              >
                Every slice turns a meal into a{" "}
                <span className="text-primary">celebration.</span>
              </h1>

              <p className="hero-stagger max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Welcome to <strong>Cake &amp; Cake Restaurant</strong> — where
                handcrafted three-tier celebration cakes meet warm all-day
                dining, specialty coffee, and French patisserie.
              </p>

              {/* Flavor switcher synced to the 3D cake via Zustand */}
              <div className="hero-stagger w-full">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Preview a signature flavour in 3D
                </p>
                <div className="flex flex-wrap gap-2">
                  {CAKE_FLAVORS.map((flavor) => {
                    const selected = activeFlavor === flavor.id;
                    return (
                      <button
                        key={flavor.id}
                        type="button"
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
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="hero-stagger flex flex-wrap gap-3 pt-1">
                <a
                  href="#reserve"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-[#9c2845]"
                >
                  Order Custom Cake
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#menu"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-8 py-3 text-base font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Explore Menu
                </a>
              </div>
            </div>

            <div className="hero-stagger">
              <CakeCanvasWrapper />
            </div>
          </div>
        </section>

        {/* Highlight Counters */}
        <section className="border-b border-border/60 bg-card/60">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
            {RESTAURANT_HIGHLIGHTS.map((stat) => (
              <div key={stat.label} className="reveal-item text-center">
                <p className="font-serif text-3xl font-bold text-primary sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Signature Menu */}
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
                <Card key={title} className="reveal-item">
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
