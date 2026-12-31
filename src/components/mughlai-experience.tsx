"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  CalendarDays,
  Car,
  ChefHat,
  Clock,
  Coffee,
  Cookie,
  Crown,
  Flame,
  IceCreamCone,
  Leaf,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Soup,
  Star,
  UtensilsCrossed,
  Wheat,
  X,
} from "lucide-react";
import { CartDrawer, ReserveModal } from "@/components/mughlai-dialogs";
import {
  MandalaWatermark,
  MughalArchDivider,
  MughalLogo,
  OrnamentalHeading,
} from "@/components/mughlai-ornaments";
import { TiltCard } from "@/components/motion/tilt-card";
import {
  LEGACY_PILLARS,
  MARQUEE_WORDS,
  MUGHLAI_CATEGORIES,
  MUGHLAI_DISHES,
  HERO_IMAGE,
  RESTAURANT_INFO,
  REVIEWS,
  type MughlaiCategoryId,
  type MughlaiDish,
} from "@/data/mughlai-data";
import { formatINR, withBasePath } from "@/lib/utils";
import { useMughlaiStore } from "@/store/use-mughlai-store";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const NAV_LINKS = [
  { href: "#top", label: "Home" },
  { href: "#signature", label: "Signature" },
  { href: "#menu", label: "Menu" },
  { href: withBasePath("/lucky-draw/"), label: "Lucky Draw" },
  { href: "#story", label: "Our Story" },
  { href: "#gallery", label: "Reviews" },
  { href: "#contact", label: "Contact" },
];

const CATEGORY_ICONS: Record<MughlaiCategoryId, typeof UtensilsCrossed> = {
  all: UtensilsCrossed,
  biryani: Soup,
  kebabs: Flame,
  curries: ChefHat,
  breads: Wheat,
  starters: Cookie,
  desserts: IceCreamCone,
  drinks: Coffee,
};

const FEATURED = MUGHLAI_DISHES.filter((d) => d.isFeatured);
const CATEGORY_WORDS = MUGHLAI_CATEGORIES.filter((c) => c.id !== "all");

function Stars({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5 text-[#f2a922]" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(value) ? "fill-current" : "opacity-35"}`} />
      ))}
    </span>
  );
}

function VegMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border-2 ${
        isVeg ? "border-green-700" : "border-red-700"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-green-700" : "bg-red-700"}`} />
      <span className="visually-hidden">{isVeg ? "Vegetarian" : "Non-vegetarian"}</span>
    </span>
  );
}

function QtyAdd({ dish, dark = false }: { dish: MughlaiDish; dark?: boolean }) {
  const [qty, setQty] = useState(1);
  const addToCart = useMughlaiStore((s) => s.addToCart);
  const setCartOpen = useMughlaiStore((s) => s.setCartOpen);
  const name = `${dish.italicTitle} ${dish.boldTitle}`;
  const stepBtn = `inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full ${
    dark ? "hover:bg-[#6b121b]" : "hover:bg-[#faf1e6]"
  }`;

  return (
    <div className="flex items-center justify-between gap-3">
      <div
        className={`inline-flex h-10 items-center gap-2 rounded-full border px-2.5 ${
          dark ? "border-[#faf1e6]/15 bg-[#2a070a]/75 text-[#faf1e6]" : "border-[#e5d2be] bg-white text-[#241410]"
        }`}
      >
        <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label={`Decrease quantity for ${name}`} className={stepBtn}>
          <Minus className="h-3 w-3" aria-hidden="true" />
        </button>
        <span className="min-w-4 text-center text-xs font-bold">{qty}</span>
        <button type="button" onClick={() => setQty((n) => n + 1)} aria-label={`Increase quantity for ${name}`} className={stepBtn}>
          <Plus className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => {
          addToCart(dish, qty);
          setQty(1);
          setCartOpen(true);
        }}
        className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f2a922] px-4 text-xs font-bold text-[#26130e] shadow-[0_8px_24px_rgba(242,169,34,0.35)] transition-colors hover:bg-[#e88d2a]"
      >
        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
        Add to Cart
      </motion.button>
    </div>
  );
}

/* ───────── Signature (horizontal scroll) card ───────── */

function SignatureCard({ dish, index }: { dish: MughlaiDish; index: number }) {
  return (
    <article
      data-h-card
      className="group relative flex w-[86vw] shrink-0 snap-center flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#5d121a] via-[#4a0e14] to-[#2a0b0d] text-[#faf1e6] shadow-[0_30px_80px_rgba(20,8,6,0.45)] sm:w-[70vw] lg:h-[66vh] lg:max-h-[600px] lg:w-[min(62vw,980px)] lg:flex-row"
    >
      <div className="relative h-64 overflow-hidden sm:h-80 lg:h-auto lg:w-[52%]">
        <img
          data-h-img
          src={withBasePath(dish.image)}
          alt={`${dish.italicTitle} ${dish.boldTitle}`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full scale-[1.18] object-cover"
        />
        <div className="absolute inset-y-0 left-0 -right-px bg-gradient-to-t from-[#2a0b0d]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#4a0e14]" />
        <span className="absolute top-5 left-5 rounded-full bg-[#26130e]/70 px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-[#f2a922] uppercase backdrop-blur">
          Chef&apos;s pick
        </span>
      </div>
      <div className="relative flex flex-1 flex-col justify-between gap-6 p-7 sm:p-9 lg:p-11">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 right-6 font-serif text-[7rem] leading-none font-bold text-[#faf1e6]/[0.06] lg:text-[10rem]"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <div>
          <div className="flex items-center gap-2.5">
            <VegMark isVeg={dish.isVeg} />
            <span className="text-[10px] font-bold tracking-[0.24em] text-[#f2a922] uppercase">{dish.category}</span>
          </div>
          <h3 className="mt-4 font-serif text-4xl leading-[1.02] sm:text-5xl">
            <span className="block font-normal italic text-[#f5e1c3]">{dish.italicTitle}</span>
            <span className="block font-bold">{dish.boldTitle}</span>
          </h3>
          <div className="mt-4 flex items-center gap-2">
            <Stars value={dish.rating} />
            <span className="text-xs font-semibold text-[#faf1e6]/85">{dish.rating.toFixed(1)}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#f5eae0]/80 sm:text-base">{dish.description}</p>
        </div>
        <div>
          <div className="mb-5 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#f2a922]">{formatINR(dish.price)}</span>
            <span className="text-sm text-[#faf1e6]/45 line-through">{formatINR(dish.originalPrice)}</span>
          </div>
          <QtyAdd dish={dish} dark />
        </div>
      </div>
    </article>
  );
}

/* ───────── Menu grid card ───────── */

function MenuCard({ dish }: { dish: MughlaiDish }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <TiltCard max={7} className="group h-full rounded-[1.75rem]">
        <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#e5d2be] bg-[#fbf5ec] shadow-[0_18px_40px_rgba(38,19,14,0.10)] transition-shadow duration-300 group-hover:shadow-[0_28px_60px_rgba(38,19,14,0.22)]">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={withBasePath(dish.image)}
              alt={`${dish.italicTitle} ${dish.boldTitle}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute top-4 right-4 flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#d8b894] bg-[#fbf5ec]/95 text-center shadow-md backdrop-blur">
              <span className="font-serif text-sm font-bold leading-none text-[#241410]">{formatINR(dish.price)}</span>
              <span className="mt-0.5 text-[10px] text-[#7c6154] line-through">{formatINR(dish.originalPrice)}</span>
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-between gap-5 p-6">
            <div>
              <div className="flex items-center justify-between">
                <VegMark isVeg={dish.isVeg} />
                <span className="flex items-center gap-1.5">
                  <Stars value={dish.rating} />
                  <span className="text-xs font-semibold text-[#5a4239]">{dish.rating.toFixed(1)}</span>
                </span>
              </div>
              <h3 className="mt-3 font-serif text-2xl leading-tight text-[#241410]">
                <span className="font-normal italic text-[#6b121b]">{dish.italicTitle} </span>
                <span className="font-bold">{dish.boldTitle}</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a4239]">{dish.description}</p>
            </div>
            <QtyAdd dish={dish} />
          </div>
        </article>
      </TiltCard>
    </motion.div>
  );
}

function ReviewCard({ quote, author, rating, dark }: { quote: string; author: string; rating: number; dark: boolean }) {
  return (
    <blockquote
      data-review
      className={`flex h-60 flex-col justify-between rounded-3xl p-6 shadow-md ${
        dark ? "bg-[#4a0e14] text-[#faf1e6]" : "border border-[#e5d2be] bg-[#fbf5ec] text-[#241410]"
      }`}
    >
      <span className={`font-serif text-5xl leading-none ${dark ? "text-[#f2a922]" : "text-[#e88d2a]"}`}>“</span>
      <p className="text-sm font-medium leading-relaxed sm:text-[15px]">{quote}</p>
      <div className="flex items-center justify-between">
        <span role="img" aria-label={`${rating} out of 5 stars`}>
          <Stars value={rating} />
        </span>
        <cite className={`text-xs font-semibold not-italic ${dark ? "text-[#f5eae0]/75" : "text-[#5a4239]"}`}>{author}</cite>
      </div>
    </blockquote>
  );
}

function GalleryTile({ src, alt }: { src: string; alt: string }) {
  return (
    <div data-review className="h-60 overflow-hidden rounded-3xl shadow-md">
      <img data-zoom src={withBasePath(src)} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
    </div>
  );
}

/* ───────── Page ───────── */

export function MughlaiExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState<MughlaiCategoryId>("all");

  const cart = useMughlaiStore((s) => s.cart);
  const setCartOpen = useMughlaiStore((s) => s.setCartOpen);
  const setReserveOpen = useMughlaiStore((s) => s.setReserveOpen);
  const cartCount = cart.reduce((sum, e) => sum + e.quantity, 0);

  const { scrollY, scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));

  const filteredDishes =
    activeCategory === "all" ? MUGHLAI_DISHES : MUGHLAI_DISHES.filter((d) => d.category === activeCategory);

  // The menu grid changes height when the category changes, so re-measure scroll triggers.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => clearTimeout(t);
  }, [activeCategory]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (ctx) => {
          const { motion: canAnimate, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };

          if (!canAnimate) return;

          /* Hero intro */
          const heroTitle = document.querySelector<HTMLElement>("[data-hero-title]");
          if (heroTitle) {
            SplitText.create(heroTitle, {
              type: "words",
              mask: "words",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.words, {
                  yPercent: 105,
                  duration: 1.2,
                  ease: "power3.out",
                  stagger: 0.08,
                  delay: 0.45,
                }),
            });
          }
          gsap.from("[data-hero-fade]", { y: 22, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.8 });

          /* Hero photo: soft fade in with a slow settle, then a gentle drift */
          gsap.fromTo(
            "[data-hero-photo-img]",
            { scale: 1.16, opacity: 0 },
            { scale: 1.04, opacity: 1, duration: 2.6, ease: "power2.out" }
          );

          /* Hero exit on scroll: photo drifts slower than the page, copy fades */
          const heroScrub = { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true };
          gsap.to("[data-hero-photo]", { yPercent: 18, ease: "none", scrollTrigger: heroScrub });
          gsap.to("[data-hero-copy]", { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: { ...heroScrub } });

          /* Section headlines: word-by-word masked reveal */
          gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
            SplitText.create(el, {
              type: "words",
              mask: "words",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.words, {
                  yPercent: 110,
                  duration: 0.9,
                  ease: "power4.out",
                  stagger: 0.06,
                  scrollTrigger: { trigger: el, start: "top 88%", once: true },
                }),
            });
          });

          /* Fade-up reveals, batched */
          gsap.set("[data-reveal]", { y: 46, opacity: 0 });
          ScrollTrigger.batch("[data-reveal]", {
            start: "top 90%",
            once: true,
            onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true }),
          });

          /* Marquee rows: endless loop that speeds up and flips with scroll direction */
          gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((row) => {
            const rev = row.dataset.marquee === "rev";
            const loop = gsap.fromTo(
              row,
              { xPercent: rev ? -50 : 0 },
              { xPercent: rev ? 0 : -50, ease: "none", duration: 30, repeat: -1 }
            );
            loop.totalTime(loop.duration() * 200); // headroom so reverse playback never stops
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

          /* Rotating mandalas */
          gsap.utils.toArray<HTMLElement>("[data-spin]").forEach((el, i) => {
            gsap.to(el, {
              rotate: i % 2 ? -200 : 200,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
            });
          });

          /* Signature dishes: pinned horizontal travel on desktop */
          if (desktop) {
            const section = document.querySelector<HTMLElement>("[data-h-section]");
            const track = document.querySelector<HTMLElement>("[data-h-track]");
            if (section && track) {
              const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
              // The pin lasts a little longer than the travel, so the last card
              // settles in the centre before the page moves on.
              const hold = () => window.innerHeight * 0.35;
              ScrollTrigger.create({
                trigger: section,
                start: "top top",
                end: () => `+=${distance() + hold()}`,
                pin: true,
                pinSpacing: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              });
              const tween = gsap.to(track, {
                x: () => -distance(),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: () => `+=${distance()}`,
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                },
              });
              gsap.utils.toArray<HTMLElement>("[data-h-card]").forEach((card) => {
                const img = card.querySelector("[data-h-img]");
                if (img) {
                  gsap.fromTo(
                    img,
                    { xPercent: -7 },
                    {
                      xPercent: 7,
                      ease: "none",
                      scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
                    }
                  );
                }
                gsap.from(card, {
                  rotateY: -22,
                  scale: 0.88,
                  opacity: 0.35,
                  transformPerspective: 1400,
                  transformOrigin: "left center",
                  ease: "power2.out",
                  scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 50%", scrub: true },
                });
              });
              gsap.to("[data-h-progress]", {
                scaleX: 1,
                ease: "none",
                scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, scrub: true },
              });
            }
          }

          /* Story: copper handi turning in 3D with scroll, timeline drawing in */
          gsap.fromTo(
            "[data-handi]",
            { rotateY: -28, rotateX: 14, scale: 0.86, transformPerspective: 1200 },
            {
              rotateY: 18,
              rotateX: -6,
              scale: 1.04,
              ease: "none",
              scrollTrigger: { trigger: "[data-story]", start: "top bottom", end: "bottom top", scrub: 1 },
            }
          );
          gsap.from("[data-timeline-line]", {
            scaleY: 0,
            transformOrigin: "top center",
            ease: "none",
            scrollTrigger: { trigger: "[data-timeline]", start: "top 80%", end: "bottom 55%", scrub: true },
          });
          gsap.from("[data-pillar]", {
            x: 40,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.18,
            scrollTrigger: { trigger: "[data-timeline]", start: "top 82%", once: true },
          });

          /* Reviews: 3D flip-in cards, slow zoom photos */
          gsap.from("[data-review]", {
            rotateX: -65,
            y: 60,
            opacity: 0,
            transformPerspective: 900,
            transformOrigin: "50% 0%",
            duration: 1,
            ease: "power3.out",
            stagger: 0.08,
            scrollTrigger: { trigger: "[data-reviews-grid]", start: "top 85%", once: true },
          });
          gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((img) => {
            gsap.fromTo(
              img,
              { scale: 1.25 },
              { scale: 1, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } }
            );
          });

          /* Reservation band: expanding circle reveal + growing headline */
          gsap.fromTo(
            "[data-cta-bg]",
            { clipPath: "circle(18% at 50% 50%)" },
            {
              clipPath: "circle(75% at 50% 50%)",
              ease: "none",
              scrollTrigger: { trigger: "[data-cta]", start: "top bottom", end: "center center", scrub: true },
            }
          );
          gsap.from("[data-cta-title]", {
            scale: 0.82,
            opacity: 0.3,
            ease: "none",
            scrollTrigger: { trigger: "[data-cta]", start: "top 90%", end: "center center", scrub: true },
          });
        }
      );

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  const contactItems = [
    { key: "address", icon: MapPin, value: RESTAURANT_INFO.address, href: RESTAURANT_INFO.mapUrl || undefined },
    {
      key: "phone",
      icon: Phone,
      value: RESTAURANT_INFO.phone,
      href: RESTAURANT_INFO.phone ? RESTAURANT_INFO.phoneHref : undefined,
    },
    { key: "hours", icon: Clock, value: RESTAURANT_INFO.hours, href: undefined },
  ].filter((c) => c.value);

  const socials = [
    { label: "Facebook", glyph: "F", href: RESTAURANT_INFO.facebookUrl },
    { label: "Instagram", glyph: "I", href: RESTAURANT_INFO.instagramUrl },
    { label: "YouTube", glyph: "Y", href: RESTAURANT_INFO.youtubeUrl },
  ].filter((s) => s.href);

  return (
    <div ref={rootRef} id="top" className="flex min-h-full flex-col bg-[#faf1e6] text-[#241410]">
      {/* Scroll progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progressX }}
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#e88d2a] via-[#f2a922] to-[#ffd27a]"
      />

      {/* Header */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
          scrolled || mobileNavOpen ? "bg-[#26130e]/85 shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between px-5 text-[#faf1e6] transition-[height] duration-500 sm:px-8 lg:px-12 ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          <a href="#top" aria-label="Cake & Cake home">
            <MughalLogo light />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative text-sm font-medium text-[#f5eae0]/88 transition-colors hover:text-[#f2a922]"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#f2a922] transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${cartCount} items`}
              className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#faf1e6]/25 text-[#faf1e6] hover:border-[#f2a922] hover:text-[#f2a922]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#f2a922] px-1 text-[10px] font-bold text-[#26130e]"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setReserveOpen(true)}
              className="hidden min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#f2a922] px-5 text-xs font-bold text-[#26130e] shadow-sm transition-colors hover:bg-[#e88d2a] sm:inline-flex"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Reserve a Table
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-expanded={mobileNavOpen}
              aria-controls="mughlai-mobile-nav"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#faf1e6]/25 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4.5 w-4.5" aria-hidden="true" /> : <Menu className="h-4.5 w-4.5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.nav
              id="mughlai-mobile-nav"
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#faf1e6]/15 text-[#faf1e6] lg:hidden"
            >
              <ul className="flex flex-col gap-1 px-5 py-4">
                {NAV_LINKS.map((l, i) => (
                  <motion.li key={l.href} initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.04 * i }}>
                    <a href={l.href} onClick={() => setMobileNavOpen(false)} className="block rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-[#4a0e14]">
                      {l.label}
                    </a>
                  </motion.li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setReserveOpen(true);
                    }}
                    className="mt-2 min-h-11 w-full cursor-pointer rounded-full bg-[#f2a922] text-xs font-bold text-[#26130e]"
                  >
                    Reserve a Table
                  </button>
                </li>
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* ───── Hero ───── */}
      <section data-hero className="relative overflow-hidden bg-[#1d0e0a] text-[#faf1e6]">
        {/* Big dish photo: top of the screen on phones, right side on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[58svh] overflow-hidden lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[64%]"
        >
          <div data-hero-photo className="absolute -inset-y-[10%] inset-x-0">
            <img
              data-hero-photo-img
              src={withBasePath(HERO_IMAGE)}
              alt=""
              width={1920}
              height={1166}
              fetchPriority="high"
              className="h-full w-full scale-[1.04] object-cover object-[62%_55%] lg:object-[55%_55%]"
            />
          </div>
          {/* Fades into the page colour so the text stays easy to read */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1d0e0a]/55 via-transparent to-[#1d0e0a] lg:hidden" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-[#1d0e0a] via-[#1d0e0a]/35 to-transparent lg:block" />
          <div className="absolute inset-0 hidden bg-gradient-to-t from-[#1d0e0a]/80 via-transparent to-[#1d0e0a]/40 lg:block" />
        </div>

        <main id="main-content" className="relative z-10">
          <div className="mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 pt-[50svh] pb-24 sm:px-8 lg:justify-center lg:px-12 lg:pt-24">
            <div data-hero-copy className="max-w-xl">
              <p
                data-hero-fade
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f2a922]/35 bg-[#1d0e0a]/60 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#f2a922] uppercase backdrop-blur"
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                New at Cake &amp; Cake
              </p>
              <h1 data-hero-title tabIndex={-1} className="font-serif text-5xl font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.5rem]">
                <span className="text-[#f2a922]">Arabic Mandi</span> <span className="text-white">Biryani</span>{" "}
                <span className="text-white">Is Here.</span>
              </h1>
              <p data-hero-fade className="mt-6 max-w-md text-base leading-relaxed text-[#f5eae0]/85 sm:text-lg">
                Our new Arabic Mandi Biryani is now on the table at Cake &amp; Cake, {RESTAURANT_INFO.town}. Call us to
                order, or book a table and taste it fresh.
              </p>
              <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3">
                <motion.a
                  href={RESTAURANT_INFO.phoneHref}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#f2a922] px-7 text-sm font-bold text-[#26130e] shadow-[0_12px_36px_rgba(242,169,34,0.4)] transition-colors hover:bg-[#ffbb3d]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call to Order {RESTAURANT_INFO.phone}
                </motion.a>
                <button
                  type="button"
                  onClick={() => setReserveOpen(true)}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#faf1e6]/30 px-7 text-sm font-semibold text-[#faf1e6] transition-colors hover:border-[#f2a922] hover:text-[#f2a922]"
                >
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  Book a Table
                </button>
                <a
                  href="#menu"
                  className="inline-flex min-h-12 items-center gap-1.5 px-2 text-sm font-semibold text-[#faf1e6]/80 underline-offset-4 transition-colors hover:text-[#f2a922] hover:underline"
                >
                  Explore Menu
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <a
            href="#signature"
            aria-label="Scroll to signature dishes"
            className="absolute bottom-16 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-[#f5eae0]/60 uppercase lg:flex"
          >
            Scroll
            <span className="relative h-10 w-6 rounded-full border border-[#f5eae0]/35">
              <motion.span
                animate={{ y: [4, 18, 4] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-1/2 h-2 w-1 -translate-x-1/2 rounded-full bg-[#f2a922]"
              />
            </span>
          </a>
        </main>

        <MughalArchDivider />
      </section>

      {/* ───── Marquee ───── */}
      <section aria-label="Our dishes" className="relative overflow-hidden bg-[#faf1e6] py-8">
        <div className="-mx-4 -rotate-2 bg-[#4a0e14] py-4 shadow-[0_18px_40px_rgba(38,19,14,0.2)]">
          <div className="flex w-max" data-marquee="fwd">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                {MARQUEE_WORDS.map((w) => (
                  <span key={w} className="flex items-center gap-6 px-6 font-serif text-2xl whitespace-nowrap text-[#faf1e6] italic sm:text-3xl">
                    {w}
                    <span className="text-sm text-[#f2a922] not-italic">◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="-mx-4 mt-3 rotate-1 border-y border-[#e5d2be] bg-[#fbf5ec] py-3" aria-hidden="true">
          <div className="flex w-max" data-marquee="rev">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {[...CATEGORY_WORDS, ...CATEGORY_WORDS].map((c, i) => (
                  <span key={`${c.id}-${i}`} className="flex items-center gap-5 px-5 text-sm font-bold tracking-[0.3em] whitespace-nowrap text-[#6b121b] uppercase">
                    {c.label}
                    <span className="text-[#e88d2a]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Lucky draw band ───── */}
      <section aria-label="Lucky draw" className="bg-[#faf1e6] px-5 pb-6 sm:px-8 lg:px-12">
        <motion.a
          href={withBasePath("/lucky-draw/")}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          className="group relative mx-auto flex max-w-7xl flex-col gap-5 overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#4a0e14_0%,#7a1520_55%,#3f0d12_100%)] p-7 text-[#faf1e6] shadow-[0_24px_60px_rgba(74,14,20,0.35)] sm:flex-row sm:items-center sm:justify-between sm:p-9"
        >
          <span aria-hidden="true" className="pointer-events-none absolute -top-1/2 -left-1/4 h-[200%] w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-1000 group-hover:translate-x-[320%]" />
          <span className="flex items-center gap-5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f2a922] text-[#26130e]">
              <Car className="h-8 w-8" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-bold tracking-[0.28em] text-[#f2a922] uppercase">Bumper prize lucky draw</span>
              <span className="mt-1 block font-serif text-2xl font-bold sm:text-3xl">Win a car this January</span>
              <span className="mt-1 block text-sm text-[#f5eae0]/80">Bills over ₹3,000 enter the draw on 17 January 2027.</span>
            </span>
          </span>
          <span className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-full bg-[#f2a922] px-6 text-sm font-bold text-[#26130e] sm:self-auto">
            See the lucky draw
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </motion.a>
      </section>

      {/* ───── Signature dishes ───── */}
      <section
        id="signature"
        data-h-section
        aria-labelledby="signature-heading"
        className="relative overflow-hidden bg-[#faf1e6] py-16 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0 lg:pt-16"
      >
        <div className="mx-auto mb-10 flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-5 sm:px-8 lg:mb-8 lg:px-12">
          <div>
            <p data-reveal className="text-xs font-bold tracking-[0.3em] text-[#e88d2a] uppercase">
              Chef&apos;s specials
            </p>
            <h2 id="signature-heading" data-split className="mt-3 font-serif text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Our <span className="text-[#e88d2a]">Signature</span> Dishes
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-sm text-[#5a4239] sm:text-base">
            A handpicked selection of our most-loved Mughlai classics.{" "}
            <span className="hidden lg:inline">Keep scrolling to travel through the feast.</span>
            <span className="lg:hidden">Swipe to see more.</span>
          </p>
        </div>

        <div className="overflow-x-auto pb-6 [scrollbar-width:none] lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
          <div data-h-track className="flex w-max snap-x snap-mandatory gap-6 px-5 sm:px-8 lg:gap-10 lg:px-12 lg:pr-[calc((100vw-min(62vw,980px))/2)]">
            {FEATURED.map((dish, i) => (
              <SignatureCard key={dish.id} dish={dish} index={i} />
            ))}
          </div>
        </div>

        <div className="mx-auto mt-8 hidden w-full max-w-7xl px-12 lg:block" aria-hidden="true">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#e5d2be]">
            <div data-h-progress className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#6b121b] to-[#f2a922]" />
          </div>
        </div>
      </section>

      {/* ───── Menu, story, reviews ───── */}
      <div className="relative overflow-hidden">
        <div data-spin aria-hidden="true" className="pointer-events-none absolute top-16 -left-24 h-56 w-56">
          <MandalaWatermark side="left" className="h-full w-full opacity-[0.16]" />
        </div>
        <div data-spin aria-hidden="true" className="pointer-events-none absolute top-[42rem] -right-24 h-64 w-64">
          <MandalaWatermark side="right" className="h-full w-full opacity-[0.16]" />
        </div>

        <section id="menu" aria-labelledby="menu-heading" className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-5 pt-20 pb-16 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p data-reveal className="text-xs font-bold tracking-[0.3em] text-[#e88d2a] uppercase">
                Order online
              </p>
              <h2 id="menu-heading" data-split className="mt-3 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
                Browse by <span className="text-[#e88d2a]">Category</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#6b121b] hover:text-[#4a0e14]"
            >
              View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div role="tablist" aria-label="Food categories" className="mt-8 grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
            {MUGHLAI_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  data-reveal
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-3.5 text-[11px] font-semibold transition-colors sm:text-xs ${
                    active ? "border-[#4a0e14] text-[#faf1e6]" : "border-[#e5d2be] bg-[#fbf5ec] text-[#3d2924] hover:border-[#e88d2a] hover:bg-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="cat-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-[#4a0e14] shadow-md"
                    />
                  )}
                  <span
                    className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 ${
                      active ? "scale-110 bg-[#faf1e6]/15 text-[#f2a922]" : "bg-[#faf1e6] text-[#6b121b]"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="relative">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <motion.div layout className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredDishes.map((dish) => (
                <MenuCard key={dish.id} dish={dish} />
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        <section id="story" data-story className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8 lg:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,#f2a92240_0%,transparent_70%)] blur-2xl" />
              <img
                data-handi
                src={withBasePath("/images/mughlai-handi.webp")}
                alt="Hammered copper biryani handi with saffron chicken biryani, brass vessels and raita"
                loading="lazy"
                decoding="async"
                className="relative mx-auto aspect-[4/3] w-full max-w-md object-contain mix-blend-multiply"
              />
            </div>

            <div className="lg:col-span-4">
              <p data-reveal className="text-xs font-bold tracking-[0.3em] text-[#e88d2a] uppercase">
                Our story
              </p>
              <h2 data-split className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">
                The Legacy of <span className="text-[#e88d2a]">Mughlai Cuisine</span>
              </h2>
              <p data-reveal className="mt-5 text-sm leading-relaxed text-[#5a4239] sm:text-base">
                A rich culinary tradition born in royal kitchens, known for its bold flavours, aromatic saffron spices, and
                timeless dum recipes perfected over generations.
              </p>
            </div>

            <div data-timeline className="relative pl-6 lg:col-span-3">
              <span aria-hidden="true" className="absolute top-6 bottom-6 left-[7px] w-px bg-[#e5d2be]" />
              <span data-timeline-line aria-hidden="true" className="absolute top-6 bottom-6 left-[7px] w-px bg-[#e88d2a]" />
              <ul className="flex flex-col gap-7">
                {LEGACY_PILLARS.map((pillar) => {
                  const Icon = pillar.icon === "crown" ? Crown : pillar.icon === "leaf" ? Leaf : ChefHat;
                  return (
                    <li key={pillar.title} data-pillar className="relative flex items-start gap-3.5">
                      <span aria-hidden="true" className="absolute top-3.5 -left-[21px] h-2.5 w-2.5 rotate-45 bg-[#e88d2a]" />
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f2a922]/25 text-[#b56a12]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-serif text-base font-bold">{pillar.title}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5a4239]">{pillar.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <section id="gallery" aria-labelledby="reviews-heading" className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-5 pt-10 pb-24 sm:px-8 lg:px-12">
          <div data-reveal className="text-center">
            <OrnamentalHeading id="reviews-heading" prefix="Customer" highlight="Reviews" />
            <p className="mt-2.5 text-sm text-[#5a4239] sm:text-base">What our guests say about their royal Mughlai experience.</p>
          </div>

          <div data-reviews-grid className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <GalleryTile src="/images/mughlai-handi.webp" alt="Copper handi biryani" />
            {REVIEWS[0] && <ReviewCard {...REVIEWS[0]} dark />}
            <GalleryTile src="/images/review-kebabs.webp" alt="Char-grilled seekh kebabs on a brass plate" />
            {REVIEWS[1] && <ReviewCard {...REVIEWS[1]} dark={false} />}
            {REVIEWS[2] && <ReviewCard {...REVIEWS[2]} dark={false} />}
            <GalleryTile src="/images/dish-chicken.webp" alt="Royal Mughlai chicken curry" />
            {REVIEWS[3] && <ReviewCard {...REVIEWS[3]} dark />}
            <GalleryTile src="/images/mughlai-hero.webp" alt="Overhead royal Mughlai platter" />
          </div>
        </section>
      </div>

      {/* ───── Reservation band ───── */}
      <section data-cta aria-labelledby="cta-heading" className="relative overflow-hidden bg-[#faf1e6] px-5 pb-24 sm:px-8 lg:px-12">
        <div data-cta-bg className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[#26130e] text-[#faf1e6]">
          <img
            data-zoom
            src={withBasePath("/images/review-kebabs.webp")}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#4a0e14]/90 via-[#26130e]/80 to-[#26130e]/95" />
          <div className="relative flex flex-col items-center px-6 py-20 text-center sm:py-28">
            <Crown className="h-8 w-8 text-[#f2a922]" aria-hidden="true" />
            <h2 id="cta-heading" data-cta-title className="mt-5 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-6xl">
              A royal table is <span className="italic text-[#f2a922]">waiting</span> for you
            </h2>
            <p className="mt-5 max-w-lg text-sm text-[#f5eae0]/80 sm:text-base">
              Reserve your seat for a slow-cooked Mughlai feast with family and friends.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setReserveOpen(true)}
              className="mt-9 inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full bg-[#f2a922] px-9 text-sm font-bold text-[#26130e] shadow-[0_12px_36px_rgba(242,169,34,0.4)] hover:bg-[#ffbb3d]"
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Reserve a Table
            </motion.button>
          </div>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer id="contact" className="bg-[#1d0e0a] text-[#faf1e6]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12">
          <div className="flex flex-col items-center justify-between gap-10 lg:flex-row lg:items-start">
            <div className="flex flex-col items-center gap-4 lg:items-start">
              <MughalLogo light />
              <p className="max-w-xs text-center text-sm text-[#f5eae0]/60 lg:text-left">
                Slow-cooked royal biryanis, smoky kebabs and velvety curries.
              </p>
            </div>

            {contactItems.length > 0 && (
              <ul className="flex flex-col gap-3 text-sm text-[#f5eae0]/80">
                {contactItems.map(({ key, icon: Icon, value, href }) => (
                  <li key={key} className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#f2a922]" aria-hidden="true" />
                    {href ? (
                      <a href={href} className="hover:text-[#f2a922]">
                        {value}
                      </a>
                    ) : (
                      <span>{value}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col items-center gap-5 lg:items-end">
              <nav aria-label="Footer" className="flex flex-wrap justify-center gap-6">
                {NAV_LINKS.slice(0, 5).map((l) => (
                  <a key={l.href} href={l.href} className="text-sm text-[#f5eae0]/80 hover:text-[#f2a922]">
                    {l.label}
                  </a>
                ))}
                <button type="button" onClick={() => setReserveOpen(true)} className="cursor-pointer text-sm text-[#f2a922] hover:underline">
                  Reserve
                </button>
              </nav>
              {socials.length > 0 && (
                <div className="flex items-center gap-3">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f2a922]/40 text-xs font-bold text-[#f2a922] transition-colors hover:bg-[#f2a922] hover:text-[#26130e]"
                    >
                      {s.glyph}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
          <p className="mt-12 border-t border-[#faf1e6]/10 pt-6 text-center text-xs text-[#f5eae0]/45">
            © 2026 Cake &amp; Cake. All Rights Reserved.
          </p>
        </div>
      </footer>

      <CartDrawer />
      <ReserveModal />
    </div>
  );
}
