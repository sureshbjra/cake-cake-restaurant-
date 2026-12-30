"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Cookie,
  Crown,
  Flame,
  IceCreamCone,
  Leaf,
  Menu,
  Minus,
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
  PalaceSilhouette,
} from "@/components/mughlai-ornaments";
import {
  LEGACY_PILLARS,
  MUGHLAI_CATEGORIES,
  MUGHLAI_DISHES,
  REVIEWS,
  type MughlaiCategoryId,
  type MughlaiDish,
} from "@/data/mughlai-data";
import { formatINR, withBasePath } from "@/lib/utils";
import { useMughlaiStore } from "@/store/use-mughlai-store";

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

function SignatureDishCard({ dish }: { dish: MughlaiDish }) {
  const [qty, setQty] = useState(1);
  const addToCart = useMughlaiStore((s) => s.addToCart);
  const setCartOpen = useMughlaiStore((s) => s.setCartOpen);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28 }}
      className="group relative mt-14 flex flex-col justify-between rounded-[1.75rem] bg-gradient-to-b from-[#5d121a] to-[#3f0b10] p-6 pt-16 text-[#faf1e6] shadow-[0_22px_50px_rgba(38,19,14,0.22)]"
    >
      {/* Tilted square food tray overlapping the top edge */}
      <div className="pointer-events-none absolute -top-14 left-1/2 w-36 -translate-x-1/2 -rotate-6 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-0 sm:w-40">
        <div className="overflow-hidden rounded-2xl border-2 border-[#f2a922]/35 bg-[#1e1410] p-1 shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
          <img
            src={withBasePath(dish.image)}
            alt={`${dish.italicTitle} ${dish.boldTitle}`}
            className="aspect-square w-full rounded-xl object-cover"
          />
        </div>
      </div>

      {/* Circular scalloped cream price badge */}
      <div className="absolute top-6 right-5 flex h-18 w-18 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#d8b894] bg-[#fbf5ec] text-center text-[#241410] shadow-md">
        <span className="text-[8px] font-bold tracking-[0.16em] uppercase text-[#6b121b]">
          Price
        </span>
        <span className="font-serif text-base font-bold leading-none">
          {formatINR(dish.price)}
        </span>
        <span className="text-[10px] text-[#7c6154] line-through">
          {formatINR(dish.originalPrice)}
        </span>
      </div>

      <div className="pr-16">
        <h3 className="font-serif text-2xl leading-tight">
          <span className="block font-normal italic text-[#f5e1c3]">
            {dish.italicTitle}
          </span>
          <span className="block font-bold text-white">{dish.boldTitle}</span>
        </h3>

        <div className="mt-2.5 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 text-[#f2a922]" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
          <span className="text-xs font-semibold text-[#faf1e6]/90">
            {dish.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#f5eae0]/82">
        {dish.description}
      </p>

      {/* Stepper pill + Saffron Gold Add to Cart */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2a070a]/75 px-2.5 border border-[#faf1e6]/15">
          <button
            type="button"
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            aria-label={`Decrease quantity for ${dish.italicTitle} ${dish.boldTitle}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#faf1e6] hover:bg-[#6b121b] cursor-pointer"
          >
            <Minus className="h-3 w-3" aria-hidden="true" />
          </button>
          <span className="min-w-4 text-center text-xs font-bold">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((n) => n + 1)}
            aria-label={`Increase quantity for ${dish.italicTitle} ${dish.boldTitle}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#faf1e6] hover:bg-[#6b121b] cursor-pointer"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            addToCart(dish, qty);
            setQty(1);
            setCartOpen(true);
          }}
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#f2a922] px-4 text-xs font-bold text-[#26130e] shadow-sm transition-transform hover:bg-[#e88d2a] active:scale-95 cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          Add to Cart
        </button>
      </div>
    </motion.article>
  );
}

export function MughlaiExperience() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<MughlaiCategoryId>("all");
  const [carouselOffset, setCarouselOffset] = useState(0);

  const cart = useMughlaiStore((s) => s.cart);
  const setCartOpen = useMughlaiStore((s) => s.setCartOpen);
  const setReserveOpen = useMughlaiStore((s) => s.setReserveOpen);
  const cartCount = cart.reduce((sum, e) => sum + e.quantity, 0);

  const filteredDishes =
    activeCategory === "all"
      ? MUGHLAI_DISHES
      : MUGHLAI_DISHES.filter((d) => d.category === activeCategory);

  const visibleCount = 3;
  const maxOffset = Math.max(0, filteredDishes.length - visibleCount);
  const safeOffset = Math.min(carouselOffset, maxOffset);
  const displayedDishes =
    activeCategory === "all"
      ? filteredDishes.slice(safeOffset, safeOffset + visibleCount)
      : filteredDishes;

  const handleCategoryChange = (cat: MughlaiCategoryId) => {
    setActiveCategory(cat);
    setCarouselOffset(0);
  };

  return (
    <div id="top" className="flex min-h-full flex-col bg-[#faf1e6] text-[#241410]">
      {/* Dark Hero Wrapper including overlaid Header */}
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_75%_42%,#6b121b_0%,#3f0d12_45%,#26130e_100%)] text-[#faf1e6]">
        <header className="relative z-30 mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#top">
            <MughalLogo light />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {[
              { href: "#top", label: "Home" },
              { href: "#menu", label: "Menu" },
              { href: "#story", label: "Our Story" },
              { href: "#gallery", label: "Gallery" },
              { href: "#contact", label: "Contact" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#f5eae0]/88 transition-colors hover:text-[#f2a922]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${cartCount} items`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#faf1e6]/25 text-[#faf1e6] hover:border-[#f2a922] hover:text-[#f2a922] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#f2a922] px-1 text-[10px] font-bold text-[#26130e]">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setReserveOpen(true)}
              className="hidden min-h-10 items-center gap-2 rounded-full bg-[#f2a922] px-5 text-xs font-bold text-[#26130e] shadow-sm transition-colors hover:bg-[#e88d2a] sm:inline-flex cursor-pointer"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Reserve a Table
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-expanded={mobileNavOpen}
              aria-controls="mughlai-mobile-nav"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#faf1e6]/25 lg:hidden cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {mobileNavOpen && (
          <nav
            id="mughlai-mobile-nav"
            aria-label="Mobile"
            className="relative z-30 border-t border-[#faf1e6]/15 bg-[#2d1610] px-5 py-4 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {[
                { href: "#top", label: "Home" },
                { href: "#menu", label: "Menu" },
                { href: "#story", label: "Our Story" },
                { href: "#gallery", label: "Gallery" },
                { href: "#contact", label: "Contact" },
              ].map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="block rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-[#4a0e14]"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setReserveOpen(true);
                  }}
                  className="mt-2 min-h-11 w-full rounded-full bg-[#f2a922] text-xs font-bold text-[#26130e] cursor-pointer"
                >
                  Reserve a Table
                </button>
              </li>
            </ul>
          </nav>
        )}

        <PalaceSilhouette />

        {/* Two-column Hero */}
        <main id="main-content" className="relative z-10">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-12 lg:px-12 lg:pt-12 lg:pb-20">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5"
            >
              <h1
                tabIndex={-1}
                className="font-serif text-5xl font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.25rem]"
              >
                <span className="text-white">Authentic</span>
                <br />
                <span className="text-[#f2a922]">Mughlai</span>
                <br />
                <span className="text-[#f2a922]">Flavours</span>
                <br />
                <span className="text-white">Start Here.</span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#f5eae0]/82">
                From rich dum biryanis to royal curries, experience the timeless
                taste of Mughlai cuisine delivered hot or plated in our dining
                room.
              </p>
              <a
                href="#menu"
                className="mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#f2a922] px-8 text-sm font-bold text-[#26130e] shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#e88d2a]"
              >
                Explore Menu
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </motion.div>

            {/* Right: Circular Crimson Platter Framing Overhead Feast */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="flex justify-center lg:col-span-7 lg:justify-end"
            >
              <div className="relative w-full max-w-[540px] rounded-full border-[5px] border-[#d49b54]/45 bg-[#4a0e14] p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.6)]">
                <img
                  src={withBasePath("/images/mughlai-hero.jpg")}
                  alt="Overhead royal Mughlai platter with hammered copper biryani handi, saffron curry, seekh kebabs, pistachio kheer, saffron, and crimson gold brocade"
                  className="aspect-square w-full rounded-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </main>

        {/* Ornamental Mughal Arch Divider */}
        <MughalArchDivider />
      </section>

      {/* Main Warm Parchment Canvas */}
      <div className="relative overflow-hidden">
        <MandalaWatermark side="left" />
        <MandalaWatermark side="right" />

        {/* Browse by Category */}
        <section
          id="menu"
          className="relative z-10 mx-auto max-w-7xl scroll-mt-10 px-5 pt-14 pb-10 sm:px-8 lg:px-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#241410] sm:text-4xl">
              Browse by <span className="text-[#e88d2a]">Category</span>
            </h2>
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6b121b] hover:text-[#4a0e14] cursor-pointer"
            >
              View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Food categories"
            className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8"
          >
            {MUGHLAI_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`flex flex-col items-center justify-center gap-2.5 rounded-2xl border px-3 py-4 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "border-[#4a0e14] bg-[#4a0e14] text-[#faf1e6] shadow-md"
                      : "border-[#e5d2be] bg-[#fbf5ec] text-[#3d2924] hover:border-[#e88d2a] hover:bg-white"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${
                      active
                        ? "bg-[#faf1e6]/15 text-[#f2a922]"
                        : "bg-[#faf1e6] text-[#6b121b]"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Our Signature Dishes Carousel */}
        <section
          aria-labelledby="signature-heading"
          className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12"
        >
          <div className="text-center">
            <OrnamentalHeading
              id="signature-heading"
              prefix="Our"
              highlight="Signature Dishes"
            />
            <p className="mt-2.5 text-sm text-[#5a4239] sm:text-base">
              A handpicked selection of our most-loved Mughlai classics.
            </p>
          </div>

          <div className="relative mt-8">
            {activeCategory === "all" && maxOffset > 0 && (
              <>
                <button
                  type="button"
                  aria-label="Previous dishes"
                  disabled={safeOffset === 0}
                  onClick={() => setCarouselOffset((o) => Math.max(0, o - 1))}
                  className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#241410] text-[#faf1e6] shadow-md transition-opacity disabled:opacity-35 lg:inline-flex lg:absolute lg:top-1/2 lg:-left-5 lg:z-20 lg:-translate-y-1/2 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next dishes"
                  disabled={safeOffset >= maxOffset}
                  onClick={() =>
                    setCarouselOffset((o) => Math.min(maxOffset, o + 1))
                  }
                  className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#241410] text-[#faf1e6] shadow-md transition-opacity disabled:opacity-35 lg:inline-flex lg:absolute lg:top-1/2 lg:-right-5 lg:z-20 lg:-translate-y-1/2 cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}

            <AnimatePresence mode="popLayout">
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {displayedDishes.map((dish) => (
                  <SignatureDishCard key={dish.id} dish={dish} />
                ))}
              </div>
            </AnimatePresence>
          </div>
        </section>

        {/* The Legacy of Mughlai Cuisine */}
        <section
          id="story"
          className="relative z-10 mx-auto max-w-7xl scroll-mt-10 px-5 py-20 sm:px-8 lg:px-12"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <img
                src={withBasePath("/images/mughlai-handi.jpg")}
                alt="Hammered copper biryani handi with saffron chicken biryani, brass vessels, raita bowl, and crimson brocade"
                className="mx-auto aspect-[4/3] w-full max-w-md object-contain mix-blend-multiply"
              />
            </div>

            <div className="lg:col-span-4">
              <h2 className="font-serif text-3xl font-bold leading-tight text-[#241410] sm:text-4xl">
                The Legacy of
                <br />
                <span className="text-[#e88d2a]">Mughlai Cuisine</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5a4239] sm:text-base">
                A rich culinary tradition born in royal kitchens, known for its
                bold flavours, aromatic saffron spices, and timeless dum
                recipes perfected over generations.
              </p>
            </div>

            {/* Right vertical golden timeline */}
            <div className="relative pl-6 lg:col-span-3">
              <span
                aria-hidden="true"
                className="absolute top-6 bottom-6 left-[7px] w-px bg-[#e88d2a]/55"
              />
              <ul className="flex flex-col gap-6">
                {LEGACY_PILLARS.map((pillar) => {
                  const Icon =
                    pillar.icon === "crown"
                      ? Crown
                      : pillar.icon === "leaf"
                        ? Leaf
                        : ChefHat;
                  return (
                    <li key={pillar.title} className="relative flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="absolute top-3.5 -left-[21px] h-2.5 w-2.5 rotate-45 bg-[#e88d2a]"
                      />
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f2a922]/25 text-[#b56a12]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-serif text-base font-bold text-[#241410]">
                          {pillar.title}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5a4239]">
                          {pillar.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Customer Reviews Bento Grid */}
        <section
          id="gallery"
          aria-labelledby="reviews-heading"
          className="relative z-10 mx-auto max-w-7xl scroll-mt-10 px-5 pt-10 pb-24 sm:px-8 lg:px-12"
        >
          <div className="text-center">
            <OrnamentalHeading
              id="reviews-heading"
              prefix="Customer"
              highlight="Reviews"
            />
            <p className="mt-2.5 text-sm text-[#5a4239] sm:text-base">
              What our guests say about their royal Mughlai experience.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="overflow-hidden rounded-3xl shadow-md">
              <img
                src={withBasePath("/images/mughlai-handi.jpg")}
                alt="Copper handi biryani"
                className="h-56 w-full object-cover"
              />
            </div>

            {REVIEWS.slice(0, 1).map((rev) => (
              <blockquote
                key={rev.id}
                className="flex h-56 flex-col justify-between rounded-3xl bg-[#4a0e14] p-6 text-[#faf1e6] shadow-md"
              >
                <span className="font-serif text-4xl leading-none text-[#f2a922]">
                  “
                </span>
                <p className="text-sm font-medium leading-relaxed">
                  {rev.quote}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#f2a922]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <cite className="text-xs font-semibold not-italic text-[#f5eae0]/75">
                    {rev.author}
                  </cite>
                </div>
              </blockquote>
            ))}

            <div className="overflow-hidden rounded-3xl shadow-md">
              <img
                src={withBasePath("/images/review-kebabs.jpg")}
                alt="Char-grilled smoky seekh kebabs on brass plate"
                className="h-56 w-full object-cover"
              />
            </div>

            {REVIEWS.slice(1, 2).map((rev) => (
              <blockquote
                key={rev.id}
                className="flex h-56 flex-col justify-between rounded-3xl border border-[#e5d2be] bg-[#fbf5ec] p-6 text-[#241410] shadow-sm"
              >
                <span className="font-serif text-4xl leading-none text-[#e88d2a]">
                  “
                </span>
                <p className="text-sm font-medium leading-relaxed">
                  {rev.quote}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#f2a922]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <cite className="text-xs font-semibold not-italic text-[#5a4239]">
                    {rev.author}
                  </cite>
                </div>
              </blockquote>
            ))}

            {REVIEWS.slice(2, 3).map((rev) => (
              <blockquote
                key={rev.id}
                className="flex h-56 flex-col justify-between rounded-3xl border border-[#e5d2be] bg-[#fbf5ec] p-6 text-[#241410] shadow-sm"
              >
                <span className="font-serif text-4xl leading-none text-[#e88d2a]">
                  “
                </span>
                <p className="text-sm font-medium leading-relaxed">
                  {rev.quote}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#f2a922]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <cite className="text-xs font-semibold not-italic text-[#5a4239]">
                    {rev.author}
                  </cite>
                </div>
              </blockquote>
            ))}

            <div className="overflow-hidden rounded-3xl shadow-md">
              <img
                src={withBasePath("/images/dish-chicken.jpg")}
                alt="Royal Mughlai chicken curry"
                className="h-56 w-full object-cover"
              />
            </div>

            {REVIEWS.slice(3, 4).map((rev) => (
              <blockquote
                key={rev.id}
                className="flex h-56 flex-col justify-between rounded-3xl bg-[#4a0e14] p-6 text-[#faf1e6] shadow-md"
              >
                <span className="font-serif text-4xl leading-none text-[#f2a922]">
                  “
                </span>
                <p className="text-sm font-medium leading-relaxed">
                  {rev.quote}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#f2a922]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <cite className="text-xs font-semibold not-italic text-[#f5eae0]/75">
                    {rev.author}
                  </cite>
                </div>
              </blockquote>
            ))}

            <div className="overflow-hidden rounded-3xl shadow-md">
              <img
                src={withBasePath("/images/mughlai-hero.jpg")}
                alt="Overhead royal Mughlai platter"
                className="h-56 w-full object-cover"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer id="contact" className="bg-[#26130e] text-[#faf1e6]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:px-12">
          <MughalLogo light />

          <div className="flex flex-col items-center gap-3 text-center">
            <nav aria-label="Footer" className="flex flex-wrap justify-center gap-6">
              {[
                { href: "#top", label: "Home" },
                { href: "#menu", label: "Menu" },
                { href: "#story", label: "Our Story" },
                { href: "#gallery", label: "Gallery" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm text-[#f5eae0]/80 hover:text-[#f2a922]"
                >
                  {l.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => setReserveOpen(true)}
                className="text-sm text-[#f2a922] hover:underline cursor-pointer"
              >
                Reserve
              </button>
            </nav>
            <p className="text-xs text-[#f5eae0]/55">
              © 2026 The Mughlai Room. All Rights Reserved.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {["F", "I", "Y"].map((glyph, i) => (
              <a
                key={glyph}
                href="#contact"
                aria-label={["Facebook", "Instagram", "YouTube"][i]}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f2a922]/40 text-xs font-bold text-[#f2a922] transition-colors hover:bg-[#f2a922] hover:text-[#26130e]"
              >
                {glyph}
              </a>
            ))}
          </div>
        </div>
      </footer>

      <CartDrawer />
      <ReserveModal />
    </div>
  );
}
