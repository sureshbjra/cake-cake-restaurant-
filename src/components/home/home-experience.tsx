"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Car, ClipboardList, CupSoda, MessageCircle, Phone, ShoppingBag, Sparkles, UtensilsCrossed } from "lucide-react";
import type { MenuGroup, MenuItem } from "@/lib/types";
import { SITE } from "@/lib/site";
import { formatINR } from "@/lib/utils";
import { useSiteMotion } from "@/components/motion/use-site-motion";
import { TiltCard } from "@/components/motion/tilt-card";
import { MenuImage } from "@/components/site/menu-image";
import { DietMark } from "@/components/site/diet-mark";
import { AddToCart } from "@/components/site/add-to-cart";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export interface CategoryTile {
  slug: string;
  name: string;
  group: MenuGroup;
  count: number;
  image: string;
  from: number;
}

export interface HomeData {
  featured: (MenuItem & { categoryName: string })[];
  tiles: CategoryTile[];
  groupCounts: Record<MenuGroup, number>;
  juiceImage: string;
  acceptingOrders: boolean;
}

const HERO_IMAGE = "/images/hero-dish.webp";

export function HomeExperience({ data }: { data: HomeData }) {
  const root = useRef<HTMLDivElement>(null);
  useSiteMotion(root);

  const orbit = data.featured.filter((f) => f.image).slice(0, 3);
  const words = data.tiles.map((t) => t.name);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;

          /* Hero intro */
          const title = root.current?.querySelector<HTMLElement>("[data-hero-title]");
          if (title) {
            SplitText.create(title, {
              type: "words,chars",
              mask: "words",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.words, { yPercent: 120, rotate: 4, duration: 1.15, ease: "power4.out", stagger: 0.07, delay: 0.25 }),
            });
          }
          gsap.from("[data-hero-fade]", { y: 26, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.7 });
          gsap.fromTo("[data-hero-plate]", { scale: 0.6, rotate: -40, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.8, ease: "expo.out", delay: 0.15 });
          gsap.to("[data-hero-spin]", { rotate: 360, duration: 60, repeat: -1, ease: "none" });
          gsap.to("[data-hero-ring]", { rotate: -360, duration: 40, repeat: -1, ease: "none" });
          gsap.from("[data-orbit]", { scale: 0, opacity: 0, duration: 0.9, ease: "back.out(2)", stagger: 0.15, delay: 1 });
          gsap.utils.toArray<HTMLElement>("[data-orbit]").forEach((el, i) => {
            gsap.to(el, { y: i % 2 ? 14 : -14, x: i % 2 ? -6 : 6, duration: 2.6 + i * 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
          });
          gsap.utils.toArray<HTMLElement>("[data-spark]").forEach((el, i) => {
            gsap.fromTo(el, { y: 0, opacity: 0 }, { y: -120 - i * 12, opacity: 0.9, duration: 3 + (i % 3), repeat: -1, delay: i * 0.45, ease: "sine.out", yoyo: false });
          });

          /* Hero on scroll: plate rises & turns, copy lifts away */
          const heroScrub = { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true };
          gsap.to("[data-hero-plate-wrap]", { yPercent: 22, rotate: 25, scale: 0.9, ease: "none", scrollTrigger: heroScrub });
          // Copy only lifts a little on wide screens; it never fades, so it stays readable.
          if (desktop) gsap.to("[data-hero-copy]", { yPercent: -10, ease: "none", scrollTrigger: { ...heroScrub } });

          /* Two kitchens: panels open like doors */
          gsap.utils.toArray<HTMLElement>("[data-door]").forEach((el, i) => {
            gsap.fromTo(
              el,
              { clipPath: "inset(18% 18% 18% 18% round 2.5rem)", rotateY: i ? -10 : 10, transformPerspective: 1400 },
              {
                clipPath: "inset(0% 0% 0% 0% round 2rem)",
                rotateY: 0,
                ease: "power2.out",
                scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 0.8 },
              }
            );
          });

          /* Favourites: pinned horizontal journey on desktop */
          if (desktop) {
            const section = root.current?.querySelector<HTMLElement>("[data-h-section]");
            const track = root.current?.querySelector<HTMLElement>("[data-h-track]");
            if (section && track) {
              const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
              const tween = gsap.to(track, {
                x: () => -distance(),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: () => `+=${distance()}`,
                  pin: true,
                  scrub: 0.7,
                  anticipatePin: 1,
                  invalidateOnRefresh: true,
                },
              });
              gsap.utils.toArray<HTMLElement>("[data-h-card]").forEach((card) => {
                gsap.fromTo(
                  card,
                  { rotateY: -22, scale: 0.9, opacity: 0.6, transformPerspective: 1400, transformOrigin: "left center" },
                  {
                    rotateY: 0,
                    scale: 1,
                    opacity: 1,
                    ease: "power2.out",
                    scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 78%", scrub: true },
                  }
                );
                const img = card.querySelector("[data-h-img]");
                if (img) {
                  gsap.fromTo(
                    img,
                    { xPercent: -8, scale: 1.15 },
                    { xPercent: 8, scale: 1.15, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } }
                  );
                }
              });
              gsap.fromTo("[data-h-progress]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, scrub: true } });
            }
          }

          /* Steps: line draws itself */
          gsap.fromTo("[data-steps-line]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 75%", end: "bottom 60%", scrub: true } });
          gsap.from("[data-step-icon]", {
            scale: 0,
            rotate: -90,
            ease: "back.out(2)",
            duration: 0.8,
            stagger: 0.2,
            scrollTrigger: { trigger: "[data-steps]", start: "top 80%", once: true },
          });

          /* Lucky draw car drives in */
          gsap.fromTo("[data-car]", { xPercent: -160, rotate: -6 }, { xPercent: 0, rotate: 0, ease: "power2.out", scrollTrigger: { trigger: "[data-lucky]", start: "top 90%", end: "center center", scrub: 1 } });

          /* Final CTA: circle reveal */
          gsap.fromTo("[data-cta-bg]", { clipPath: "circle(8% at 50% 60%)" }, { clipPath: "circle(120% at 50% 60%)", ease: "none", scrollTrigger: { trigger: "[data-cta]", start: "top 90%", end: "center center", scrub: true } });
        }
      );
    },
    { scope: root }
  );

  return (
    <div ref={root}>
      {/* ───────────── Hero ───────────── */}
      <section
        data-hero
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,#6b121b_0%,#2d1610_45%,#1d0e0a_100%)] pt-24 pb-16 text-[#faf1e6]"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#f2a922_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
          <div data-hero-copy className="relative z-10 order-2 lg:order-1">
            <p data-hero-fade className="inline-flex items-center gap-2 rounded-full border border-[#f2a922]/40 bg-[#f2a922]/10 px-4 py-1.5 text-xs font-bold tracking-[0.25em] text-[#f2a922] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> {SITE.town} · Restaurant &amp; Juice Bar
            </p>
            <h1 data-hero-title className="mt-6 font-serif text-[2.75rem] leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Arabic Mandi, Biryani <span className="text-[#f2a922] italic">&amp;</span> Fresh Shakes
            </h1>
            <p data-hero-fade className="mt-5 max-w-xl text-lg text-[#faf1e6]/90">
              {SITE.tagline}. Order online in a minute, then pick it up or have it delivered. Pay when you get your food.
            </p>
            <div data-hero-fade className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="group inline-flex min-h-14 items-center gap-2 rounded-full bg-[#f2a922] px-7 text-base font-bold text-[#26130e] shadow-[0_14px_40px_rgba(242,169,34,.4)] transition hover:bg-[#ffbf45]"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden /> Order online
                <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden />
              </Link>
              <a href={SITE.phoneHref} className="inline-flex min-h-14 items-center gap-2 rounded-full border border-[#faf1e6]/50 bg-white/5 px-6 font-semibold text-[#faf1e6] hover:border-[#f2a922] hover:text-[#f2a922]">
                <Phone className="h-5 w-5" aria-hidden /> Call {SITE.phone}
              </a>
            </div>
            <dl data-hero-fade className="mt-10 flex gap-8 text-sm">
              <div>
                <dt className="text-[#faf1e6]/80">Restaurant</dt>
                <dd className="font-serif text-3xl font-bold text-[#f2a922]">{data.groupCounts.restaurant}<span className="text-base text-[#faf1e6]/80"> dishes</span></dd>
              </div>
              <div>
                <dt className="text-[#faf1e6]/80">Juice bar</dt>
                <dd className="font-serif text-3xl font-bold text-[#f2a922]">{data.groupCounts["juice-bar"]}<span className="text-base text-[#faf1e6]/80"> drinks &amp; desserts</span></dd>
              </div>
            </dl>
          </div>

          <div data-hero-plate-wrap className="relative order-1 mx-auto aspect-square w-[min(88vw,560px)] lg:order-2">
            <div data-hero-ring aria-hidden className="absolute inset-[-4%] rounded-full border border-dashed border-[#f2a922]/35" />
            <div aria-hidden className="absolute inset-[3%] rounded-full bg-[conic-gradient(from_0deg,#f2a922,#6b121b,#f2a922,#c97719,#f2a922)] p-[3px] shadow-[0_40px_120px_rgba(242,169,34,.25)]">
              <div className="h-full w-full rounded-full bg-[#1d0e0a]" />
            </div>
            <div data-hero-plate className="absolute inset-[6%] overflow-hidden rounded-full shadow-[inset_0_0_60px_rgba(0,0,0,.6)]">
              <div data-hero-spin className="h-full w-full">
                <MenuImage src={HERO_IMAGE} alt="Arabic Mandi with grilled chicken" eager className="h-full w-full" />
              </div>
            </div>
            {Array.from({ length: 7 }).map((_, i) => (
              <span
                key={i}
                data-spark
                aria-hidden
                className="absolute h-1.5 w-1.5 rounded-full bg-[#f2a922] blur-[1px]"
                style={{ left: `${18 + i * 10}%`, bottom: `${20 + (i % 3) * 6}%` }}
              />
            ))}
            {orbit.map((f, i) => (
              <Link
                key={f.id}
                href={`/menu?dish=${f.slug}`}
                data-orbit
                className="absolute flex items-center gap-2 rounded-2xl border border-white/15 bg-[#26130e]/80 p-1.5 pr-3 shadow-[0_18px_40px_rgba(0,0,0,.45)] backdrop-blur-md"
                style={[{ left: "-4%", top: "12%" }, { right: "-6%", top: "46%" }, { left: "6%", bottom: "2%" }][i]}
              >
                <MenuImage src={f.image} alt={f.name} className="h-11 w-11 rounded-xl sm:h-14 sm:w-14" />
                <span className="max-w-[8.5rem] text-left leading-tight">
                  <span className="block truncate text-xs font-semibold sm:text-sm">{f.name}</span>
                  <span className="text-xs font-bold text-[#f2a922]">{f.options.length ? "from " : ""}{formatINR(f.price)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Marquee ───────────── */}
      <section aria-label="Our menu sections" className="overflow-hidden border-y border-[#e5d2be] bg-[#faf1e6] py-5">
        <div data-marquee className="flex w-max gap-8 whitespace-nowrap">
          {[...words, ...words].map((w, i) => (
            <span key={i} className="flex items-center gap-8 font-serif text-3xl font-bold text-[#4a0e14] sm:text-5xl">
              {w} <span className="text-xl text-[#f2a922]">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* ───────────── Two kitchens ───────────── */}
      <section className="bg-[#faf1e6] px-4 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p data-reveal className="text-center text-xs font-bold tracking-[0.3em] text-[#c97719] uppercase">One address, two kitchens</p>
          <h2 data-split className="mx-auto mt-3 max-w-3xl text-center font-serif text-4xl font-bold text-[#241410] sm:text-6xl">
            From sizzling mandi to thick, cold shakes
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {([
              { group: "restaurant" as const, title: "Restaurant", text: "Mandi, alfaham, biryani, shawarma, parotta and Chinese favourites.", image: HERO_IMAGE, icon: UtensilsCrossed, href: "/menu?kitchen=restaurant" },
              { group: "juice-bar" as const, title: "Juice Bar", text: "Milk shakes, mojitos, fresh juices, Sharjah shakes, falooda and ice cream.", image: data.juiceImage, icon: CupSoda, href: "/menu?kitchen=juice-bar" },
            ]).map((k) => (
              <Link key={k.group} href={k.href} data-door className="group relative block aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-[5/4]">
                <div data-zoom className="absolute inset-0">
                  <MenuImage src={k.image} alt={k.title} className="h-full w-full" imgClassName="transition duration-700 group-hover:scale-105" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#1d0e0a] via-[#1d0e0a]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-[#faf1e6] sm:p-9">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f2a922] text-[#26130e]">
                    <k.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">{k.title}</h3>
                  <p className="mt-2 max-w-md text-[#faf1e6]/80">{k.text}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-bold text-[#f2a922]">
                    {data.groupCounts[k.group]} items <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── House favourites (pinned horizontal on desktop) ───────────── */}
      {data.featured.length > 0 && (
        <section data-h-section className="relative overflow-hidden bg-[#26130e] py-16 text-[#faf1e6] lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <p className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">House favourites</p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <h2 data-split className="font-serif text-4xl font-bold sm:text-6xl">What everyone orders</h2>
              <Link href="/menu" className="inline-flex items-center gap-2 font-semibold text-[#f2a922]">
                See the full menu <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 hidden h-0.5 w-full overflow-hidden rounded bg-white/10 lg:block">
              <div data-h-progress className="h-full origin-left scale-x-0 bg-[#f2a922]" />
            </div>
          </div>
          <div className="mt-8 snap-x snap-mandatory overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:overflow-visible lg:pb-0">
            <div data-h-track className="flex w-max gap-5 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
              {data.featured.map((f) => (
                <article data-h-card key={f.id} className="w-[78vw] max-w-[340px] shrink-0 snap-center sm:w-[340px]">
                  <TiltCard className="h-full rounded-[1.75rem]">
                    <div className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#2d1610]">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <div data-h-img className="absolute inset-0">
                          <MenuImage src={f.image} alt={f.name} className="h-full w-full" />
                        </div>
                        <span className="absolute top-3 left-3 rounded-full bg-[#26130e]/80 px-3 py-1 text-xs font-semibold backdrop-blur">{f.categoryName}</span>
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <div className="flex items-start gap-2">
                          <DietMark diet={f.diet} className="mt-1" />
                          <h3 className="font-serif text-2xl leading-tight font-bold">{f.name}</h3>
                        </div>
                        {f.description && <p className="text-sm text-[#faf1e6]/80">{f.description}</p>}
                        <AddToCart item={f} dark className="mt-auto" />
                      </div>
                    </div>
                  </TiltCard>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────────── Category tiles ───────────── */}
      <section className="bg-[#faf1e6] px-4 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p data-reveal className="text-xs font-bold tracking-[0.3em] text-[#c97719] uppercase">The full menu</p>
          <h2 data-split className="mt-3 max-w-3xl font-serif text-4xl font-bold text-[#241410] sm:text-6xl">
            {data.tiles.length} sections, all made to order
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {data.tiles.map((t) => (
              <Link key={t.slug} href={`/menu?section=${t.slug}`} data-pop className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#26130e] shadow-[0_14px_36px_rgba(38,19,14,.15)]">
                <MenuImage src={t.image} alt={t.name} className="absolute inset-0 h-full w-full" imgClassName="transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1d0e0a] via-[#1d0e0a]/55 via-45% to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-[#faf1e6] sm:p-5">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#f2a922] uppercase">{t.group === "juice-bar" ? "Juice bar" : "Restaurant"}</p>
                  <h3 className="mt-1 font-serif text-xl leading-tight font-bold sm:text-2xl">{t.name}</h3>
                  <p className="mt-1 text-xs text-[#faf1e6]/70">
                    {t.count} items · from {formatINR(t.from)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── How ordering works ───────────── */}
      <section data-steps className="bg-[#fbf5ec] px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 data-split className="text-center font-serif text-4xl font-bold text-[#241410] sm:text-5xl">Order in three easy steps</h2>
          <div className="relative mt-14 grid gap-10 md:grid-cols-3">
            <div aria-hidden className="absolute top-8 right-[16%] left-[16%] hidden h-0.5 md:block">
              <div data-steps-line className="h-full origin-left bg-gradient-to-r from-[#f2a922] to-[#6b121b]" />
            </div>
            {[
              { icon: ShoppingBag, title: "Pick your food", text: "Choose from the full menu, sizes and all." },
              { icon: ClipboardList, title: "Place the order", text: "Add your name and phone. Pickup or delivery." },
              { icon: MessageCircle, title: "We confirm", text: "We call or WhatsApp you. Pay when you get it." },
            ].map((s, i) => (
              <div key={s.title} data-reveal className="relative flex flex-col items-center text-center">
                <span data-step-icon className="relative z-10 grid h-16 w-16 place-items-center rounded-full bg-[#4a0e14] text-[#f2a922] shadow-[0_12px_30px_rgba(74,14,20,.35)] ring-8 ring-[#fbf5ec]">
                  <s.icon className="h-7 w-7" aria-hidden />
                </span>
                <span className="mt-4 text-xs font-bold tracking-[0.25em] text-[#c97719] uppercase">Step {i + 1}</span>
                <h3 className="mt-1 font-serif text-2xl font-bold text-[#241410]">{s.title}</h3>
                <p className="mt-2 max-w-xs text-[#5a4239]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Lucky draw ───────────── */}
      <section data-lucky className="overflow-hidden bg-[#faf1e6] px-4 pb-20 sm:px-8">
        <Link
          href="/lucky-draw"
          className="group relative mx-auto flex max-w-6xl flex-col items-center gap-6 overflow-hidden rounded-[2rem] bg-[linear-gradient(120deg,#4a0e14,#6b121b_50%,#c97719)] px-6 py-10 text-center text-[#faf1e6] shadow-[0_24px_60px_rgba(74,14,20,.3)] sm:flex-row sm:px-12 sm:text-left"
        >
          <span data-car className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-[#f2a922] text-[#26130e]">
            <Car className="h-12 w-12" aria-hidden />
          </span>
          <div className="flex-1">
            <p className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">Lucky draw</p>
            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">Spend over ₹3000 and you could win a car</h2>
            <p className="mt-2 text-[#faf1e6]/80">Draw on 17 January 2027.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#faf1e6] px-6 py-3 font-bold text-[#4a0e14]">
            See details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
      </section>

      {/* ───────────── Final call to action ───────────── */}
      <section data-cta className="relative overflow-hidden px-5 py-24 text-center sm:py-32">
        <div data-cta-bg aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,#6b121b,#26130e_70%)]" />
        <div className="relative mx-auto max-w-3xl text-[#faf1e6]">
          <h2 data-split className="font-serif text-5xl font-bold sm:text-7xl">Hungry already?</h2>
          <p data-reveal className="mt-5 text-lg text-[#faf1e6]/80">
            {data.acceptingOrders ? "Your order goes straight to our kitchen." : "Online orders are paused right now. Call us and we'll take your order."}
          </p>
          <div data-reveal className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/menu" className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#f2a922] px-8 font-bold text-[#26130e]">
              <ShoppingBag className="h-5 w-5" aria-hidden /> Start your order
            </Link>
            <a href={SITE.phoneHref} className="inline-flex min-h-14 items-center gap-2 rounded-full border border-[#faf1e6]/30 px-7 font-semibold">
              <Phone className="h-5 w-5" aria-hidden /> {SITE.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
