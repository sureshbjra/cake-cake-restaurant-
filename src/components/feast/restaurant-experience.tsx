"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { BIRYANI_ITEMS, BIRYANI_PHOTOS, BUCKET_BIRYANI } from "@/data/feast-data";
import { RESTAURANT_INFO } from "@/data/mughlai-data";
import {
  CallButton,
  Cardamom,
  Cinnamon,
  FeastFooter,
  FeastHeader,
  LuckyDrawBand,
  MintLeaf,
  Photo,
  PriceLine,
  StarAnise,
} from "@/components/feast/shared";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/** Steam wisps that rise from the pot. */
function Steam({ className, count = 5 }: { className?: string; count?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 260" className={className} preserveAspectRatio="xMidYMax meet">
      <defs>
        <filter id="r-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {Array.from({ length: count }, (_, i) => {
        const x = 60 + i * (180 / Math.max(1, count - 1));
        return (
          <path
            key={i}
            data-steam
            d={`M${x} 250 C${x - 30} 200 ${x + 30} 160 ${x} 110 C${x - 26} 70 ${x + 20} 40 ${x} 0`}
            stroke="#fff"
            strokeWidth="14"
            strokeLinecap="round"
            fill="none"
            opacity="0"
            filter="url(#r-blur)"
          />
        );
      })}
    </svg>
  );
}

/** Flames for the dum section. */
function Fire({ className }: { className?: string }) {
  const flames = [
    [40, 0.8], [90, 1.1], [140, 0.9], [190, 1.25], [240, 1], [290, 1.15], [340, 0.85], [390, 1.05], [440, 0.9],
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 480 160" preserveAspectRatio="xMidYMax slice" className={className}>
      <defs>
        <linearGradient id="r-fire" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="25%" stopColor="#ffc23d" />
          <stop offset="60%" stopColor="#ff6a1a" />
          <stop offset="100%" stopColor="#c4101f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="140" width="480" height="20" fill="#ff8a1f" opacity="0.35" />
      {flames.map(([x, s]) => (
        <path
          key={x}
          data-flame
          d={`M${x} 160 C${x - 28} 130 ${x - 10} 90 ${x} ${160 - 140 * s} C${x + 10} 90 ${x + 28} 130 ${x} 160Z`}
          fill="url(#r-fire)"
        />
      ))}
    </svg>
  );
}

type Bit = { kind: "rice" | "cardamom" | "onion" | "mint" | "saffron"; x: number; y: number; r: number; s: number };

/** Where each falling bit lands on the plate (x, y as % of the plate box). Fixed, so server and client match. */
const FALLING: Bit[] = Array.from({ length: 46 }, (_, i) => {
  const kinds: Bit["kind"][] = ["rice", "rice", "rice", "saffron", "onion", "rice", "cardamom", "rice", "mint", "onion"];
  const a = (i * 137.5 * Math.PI) / 180;
  const rad = 8 + ((i * 53) % 34);
  return {
    kind: kinds[i % kinds.length],
    x: 50 + Math.cos(a) * rad,
    y: 50 + Math.sin(a) * rad * 0.8,
    r: (i * 67) % 360,
    s: 0.8 + ((i * 29) % 50) / 100,
  };
});

function FallingBit({ bit }: { bit: Bit }) {
  switch (bit.kind) {
    case "rice":
      return <span className="block h-[5px] w-[16px] rounded-full bg-[linear-gradient(180deg,#fffdf6,#efe2c6)] shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />;
    case "saffron":
      return <span className="block h-[4px] w-[18px] rounded-full bg-[linear-gradient(180deg,#ffb02e,#e06a00)]" />;
    case "onion":
      return (
        <svg viewBox="0 0 30 20" className="h-4 w-6">
          <path d="M3 14C8 4 22 2 27 10" stroke="#8a4a1a" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M5 13C10 6 20 5 25 10" stroke="#c98a52" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "cardamom":
      return <Cardamom size={14} className="static" style={{ position: "relative" }} />;
    case "mint":
      return <MintLeaf size={16} className="static" style={{ position: "relative" }} />;
  }
}

const SPICES: { kind: "cardamom" | "cinnamon" | "anise"; left: number; top: number; depth: number }[] = [
  { kind: "cinnamon", left: 3, top: 6, depth: 1.5 },
  { kind: "cardamom", left: 90, top: 4, depth: 1.1 },
  { kind: "anise", left: 82, top: 30, depth: 1.8 },
  { kind: "cardamom", left: 8, top: 34, depth: 0.9 },
  { kind: "cinnamon", left: 88, top: 58, depth: 1.2 },
  { kind: "anise", left: 4, top: 62, depth: 1.4 },
  { kind: "cardamom", left: 50, top: 2, depth: 1.6 },
  { kind: "cinnamon", left: 40, top: 92, depth: 1 },
  { kind: "cardamom", left: 70, top: 86, depth: 1.7 },
  { kind: "anise", left: 22, top: 84, depth: 0.8 },
];

export function RestaurantExperience() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-r-lid]", { opacity: 0 });
        gsap.set("[data-r-seal]", { opacity: 0 });
        gsap.set("[data-r-line2]", { opacity: 1, y: 0 });
        gsap.set("[data-r-bit]", { opacity: 1 });
        gsap.set("[data-r-dum-copy]", { opacity: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const small = window.matchMedia("(max-width: 767px)").matches;
        const split = SplitText.create("[data-r-title]", { type: "chars,words", charsClass: "inline-block" });

        /* Steam that keeps rising while a section is on screen. */
        const steamLoop = (scope: string) =>
          gsap.utils.toArray<SVGPathElement>(`${scope} [data-steam]`).map((p, i) =>
            gsap.fromTo(
              p,
              { opacity: 0, y: 40, scaleY: 0.8 },
              {
                opacity: 0.55,
                y: -60,
                scaleY: 1.1,
                duration: 2.6 + (i % 3) * 0.5,
                delay: i * 0.45,
                repeat: -1,
                ease: "sine.out",
                keyframes: { opacity: [0, 0.55, 0] },
              },
            ),
          );

        /* 1. Hero: the sealed handi. On scroll the seal cracks, the lid lifts and steam pours out. */
        const intro = gsap.timeline({ delay: 0.2 });
        intro
          .from(split.chars, { yPercent: 110, opacity: 0, stagger: 0.025, duration: 0.8, ease: "power4.out" })
          .from("[data-r-sub]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.4")
          .from("[data-r-pot]", { y: 90, scale: 0.9, opacity: 0, duration: 1.1, ease: "power3.out" }, 0.15);
        gsap.to("[data-r-lid]", { y: -4, duration: 0.18, repeat: -1, yoyo: true, ease: "sine.inOut", repeatDelay: 1.6 });

        const heroSteam = steamLoop("[data-r-hero]");
        heroSteam.forEach((t) => t.pause());

        const hero = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-r-hero]",
            start: "top top",
            end: small ? "+=110%" : "+=140%",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            onUpdate: (self) => heroSteam.forEach((t) => (self.progress > 0.15 ? t.play() : t.pause())),
          },
        });
        hero
          .to("[data-r-seal]", { opacity: 0, scale: 1.08, duration: 0.4 }, 0)
          .to("[data-r-lid]", { yPercent: -70, xPercent: 28, rotate: 18, duration: 1.2, ease: "power2.inOut" }, 0.3)
          .to("[data-r-lid]", { yPercent: -160, xPercent: 70, rotate: 32, opacity: 0, duration: 0.8 }, 1.4)
          .fromTo("[data-r-bowl]", { scale: 0.94 }, { scale: 1.04, duration: 2 }, 0.3)
          .to("[data-r-title-wrap]", { y: small ? -30 : -60, opacity: 0.25, duration: 1 }, 1.1)
          .fromTo("[data-r-line2]", { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 1.7);

        /* 2. Every grain: rice, spice, fried onion and mint fall onto the plate. */
        const fall = gsap.timeline({
          scrollTrigger: { trigger: "[data-r-plate]", start: "top top", end: small ? "+=110%" : "+=140%", scrub: 0.6, pin: true, anticipatePin: 1 },
        });
        gsap.utils.toArray<HTMLElement>("[data-r-bit]").forEach((el, i) => {
          fall.fromTo(
            el,
            { y: () => -(window.innerHeight * (0.7 + (i % 5) * 0.12)), x: () => ((i % 7) - 3) * 30, rotate: (i * 47) % 360, opacity: 1 },
            { y: 0, x: 0, rotate: `+=${180 + (i % 4) * 90}`, duration: 1, ease: "power2.in" },
            (i % 12) * 0.08,
          );
        });
        fall
          .fromTo("[data-r-plate-photo]", { scale: 0.9, rotate: -8 }, { scale: 1, rotate: 0, duration: 1.8 }, 0)
          .fromTo("[data-r-plate-copy]", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 1.3);

        /* 3. Dish cards with spices drifting at different depths. */
        gsap.utils.toArray<HTMLElement>("[data-r-card]").forEach((card, i) => {
          gsap.from(card, {
            y: 90 + (i % 3) * 40,
            opacity: 0,
            rotate: i % 2 ? 3 : -3,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 92%" },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-r-spice]").forEach((el) => {
          const depth = Number(el.dataset.depth || 1);
          gsap.fromTo(
            el,
            { y: 160 * depth, rotate: -50 * depth },
            {
              y: -220 * depth,
              rotate: 70 * depth,
              ease: "none",
              scrollTrigger: { trigger: "[data-r-dishes]", start: "top bottom", end: "bottom top", scrub: 0.5 },
            },
          );
        });

        /* 4. Dum: fire below, steam above, the copy rises in. */
        gsap.utils.toArray<SVGPathElement>("[data-flame]").forEach((f, i) => {
          gsap.to(f, {
            scaleY: 0.75 + (i % 3) * 0.12,
            scaleX: 1.08,
            duration: 0.18 + (i % 4) * 0.05,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            transformOrigin: "50% 100%",
          });
        });
        const dumSteam = steamLoop("[data-r-dum]");
        dumSteam.forEach((t) => t.pause());
        ScrollTrigger.create({
          trigger: "[data-r-dum]",
          start: "top 80%",
          end: "bottom top",
          onToggle: (self) => dumSteam.forEach((t) => (self.isActive ? t.play() : t.pause())),
        });
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-r-dum]", start: "top 70%", end: "center center", scrub: 0.6 } })
          .fromTo("[data-r-dum-photo]", { scale: 0.85, y: 60 }, { scale: 1, y: 0 })
          .fromTo("[data-r-dum-copy]", { y: 40, opacity: 0 }, { y: 0, opacity: 1 }, 0.3)
          .fromTo("[data-r-fire]", { yPercent: 60 }, { yPercent: 0 }, 0);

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
        {/* 1. Hero: the sealed handi */}
        <section data-r-hero className="relative h-[100svh] overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute top-[58%] left-1/2 h-[95vmin] w-[95vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#7a3d12_0%,rgba(122,61,18,0.3)_40%,transparent_70%)]"
          />
          <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[auto_1fr] items-center gap-4 px-5 pt-24 pb-8 sm:px-8 lg:grid-cols-2 lg:grid-rows-1 lg:px-12 lg:pt-16">
            <div className="relative z-10 text-center lg:text-left">
              <div data-r-title-wrap>
                <p data-r-sub className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">
                  Cake &amp; Cake restaurant
                </p>
                <h1 data-r-title className="mt-3 font-serif text-5xl leading-[1.05] font-bold sm:text-7xl">
                  Lift the lid.
                </h1>
              </div>
              <p data-r-line2 className="mt-3 font-serif text-2xl text-[#f2a922] italic opacity-0 sm:text-3xl">
                Our new Kolunthiya Biryani.
              </p>
              <p data-r-sub className="mx-auto mt-4 max-w-md text-base text-[#faf1e6]/80 sm:text-lg lg:mx-0">
                Biryani and mandi at Cake &amp; Cake, {RESTAURANT_INFO.address.charAt(0).toLowerCase()}
                {RESTAURANT_INFO.address.slice(1)}.
              </p>
            </div>

            <div className="relative flex h-full items-end justify-center lg:items-center">
              <div data-r-pot className="relative aspect-square w-[min(80vw,42svh)] lg:w-[min(36vw,64svh)]">
                <Steam className="pointer-events-none absolute bottom-[55%] left-1/2 z-20 h-[90%] w-[90%] -translate-x-1/2" count={5} />
                {/* Copper rim */}
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f0a36b,#b5602c_45%,#6e3315_80%,#3b1a0b)] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85)]" />
                <div data-r-bowl className="absolute inset-[5%] overflow-hidden rounded-full">
                  <Photo src={BIRYANI_PHOTOS.hero} alt="Kolunthiya Biryani, seen from above" eager className="h-full w-full" imgClassName="origin-[62%_52%] scale-[1.55]" />
                </div>
                {/* Dough seal around the lid */}
                <div
                  data-r-seal
                  aria-hidden="true"
                  className="absolute inset-[3%] rounded-full border-[10px] border-[#e8cfa2] shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)] sm:border-[14px]"
                />
                {/* Copper lid */}
                <svg data-r-lid aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-[4%] z-10 drop-shadow-[0_24px_30px_rgba(0,0,0,0.55)]">
                  <defs>
                    <radialGradient id="r-lid-g" cx="38%" cy="32%" r="75%">
                      <stop offset="0%" stopColor="#ffd0a1" />
                      <stop offset="25%" stopColor="#e08a4c" />
                      <stop offset="65%" stopColor="#a4501f" />
                      <stop offset="100%" stopColor="#5a2a10" />
                    </radialGradient>
                    <radialGradient id="r-knob" cx="40%" cy="35%" r="70%">
                      <stop offset="0%" stopColor="#fff1c9" />
                      <stop offset="50%" stopColor="#d6a043" />
                      <stop offset="100%" stopColor="#7a5418" />
                    </radialGradient>
                  </defs>
                  <circle cx="100" cy="100" r="99" fill="url(#r-lid-g)" />
                  {Array.from({ length: 40 }, (_, i) => {
                    const a = i * 2.4;
                    const rr = 14 + ((i * 37) % 78);
                    return <circle key={i} cx={100 + Math.cos(a) * rr} cy={100 + Math.sin(a) * rr} r={3 + (i % 3)} fill="#fff" opacity="0.08" />;
                  })}
                  <circle cx="100" cy="100" r="86" fill="none" stroke="#5a2a10" strokeWidth="1.5" opacity="0.5" />
                  <circle cx="100" cy="100" r="22" fill="url(#r-knob)" />
                  <circle cx="100" cy="100" r="12" fill="#b88a2e" />
                  <ellipse cx="72" cy="64" rx="26" ry="10" fill="#fff" opacity="0.18" transform="rotate(-35 72 64)" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Every grain */}
        <section data-r-plate className="relative flex h-[100svh] items-center overflow-hidden bg-[#faf1e6] text-[#26130e]">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:px-12">
            <div className="relative z-10">
              <h2 className="font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">Every grain. Every spice.</h2>
              <p data-r-plate-copy className="mt-4 max-w-md text-lg text-[#5a4239]">
                Our new Kolunthiya Biryani comes with generous pieces of chicken. Come hungry.
              </p>
            </div>
            <div className="relative mx-auto aspect-square w-[min(84vw,48svh)] lg:w-[min(42vw,70svh)]">
              <div data-r-plate-photo className="absolute inset-0 overflow-hidden rounded-full shadow-[0_40px_80px_-30px_rgba(38,19,14,0.7)]">
                <Photo src={BIRYANI_PHOTOS.plate} alt="A plate of Chicken Dum Biryani" className="h-full w-full" />
              </div>
              {FALLING.map((bit, i) => (
                <span
                  key={i}
                  data-r-bit
                  aria-hidden="true"
                  className="absolute"
                  style={{ left: `${bit.x}%`, top: `${bit.y}%`, transform: `rotate(${bit.r}deg) scale(${bit.s})` }}
                >
                  <FallingBit bit={bit} />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Dishes with real prices */}
        <section data-r-dishes className="relative overflow-hidden bg-[#fbf3e8] py-24 text-[#26130e] sm:py-32">
          {SPICES.map((s, i) => (
            <div key={i} data-r-spice data-depth={s.depth} className="absolute" style={{ left: `${s.left}%`, top: `${s.top}%` }}>
              {s.kind === "cardamom" && <Cardamom size={26 + s.depth * 10} className="static" style={{ position: "relative" }} />}
              {s.kind === "cinnamon" && <Cinnamon size={70 + s.depth * 30} className="static" style={{ position: "relative" }} />}
              {s.kind === "anise" && <StarAnise size={34 + s.depth * 12} className="static" style={{ position: "relative" }} />}
            </div>
          ))}
          <div className="relative mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
            <p className="text-xs font-bold tracking-[0.3em] text-[#6b121b] uppercase">Biryani &amp; mandi</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">From our menu, at our prices.</h2>
            <ul className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {BIRYANI_ITEMS.map((item) => (
                <li
                  key={item.name}
                  data-r-card
                  className="group overflow-hidden rounded-[22px] bg-white shadow-[0_20px_50px_-25px_rgba(38,19,14,0.45)]"
                >
                  <div className="relative">
                    <Photo src={item.image} alt={item.name} className="aspect-square" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                    {item.note && (
                      <span className="absolute top-3 left-3 rounded-full bg-[#f2a922] px-3 py-1 text-xs font-bold text-[#26130e]">{item.note}</span>
                    )}
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="text-sm font-semibold sm:text-base">{item.name}</h3>
                    <div className="mt-1">
                      <PriceLine item={item} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Dum */}
        <section data-r-dum className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_80%,#5a1a0a_0%,#1d0b06_55%,#0d0503_100%)] pt-24 pb-0">
          <div className="relative mx-auto flex max-w-5xl flex-col items-center px-5 text-center">
            <div className="relative aspect-square w-[min(72vw,44svh)]">
              <Steam className="pointer-events-none absolute bottom-[60%] left-1/2 z-10 h-[90%] w-[90%] -translate-x-1/2" count={4} />
              <div data-r-dum-photo className="absolute inset-0 overflow-hidden rounded-full shadow-[0_0_80px_-10px_rgba(255,120,30,0.55)]">
                <Photo src={BIRYANI_PHOTOS.dum} alt="Beef Biryani on a brass plate" className="h-full w-full" />
              </div>
            </div>
            <div data-r-dum-copy className="relative z-10 mt-10">
              <h2 className="font-serif text-4xl leading-[1.05] font-bold sm:text-6xl">Hot, fresh and ready for your table.</h2>
              <p className="mx-auto mt-4 max-w-lg text-lg text-[#faf1e6]/85">
                Feeding the family? {BUCKET_BIRYANI.name}: Half ₹{BUCKET_BIRYANI.options![0].price}, Full ₹
                {BUCKET_BIRYANI.options![1].price}.
              </p>
              <div className="mt-7 flex justify-center">
                <CallButton>Call to order</CallButton>
              </div>
            </div>
          </div>
          <div className="relative mt-12 h-40 sm:h-52">
            <Fire className="absolute inset-0 h-full w-full" />
            <div data-r-fire aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,#ff8a1f55,transparent)]" />
          </div>
        </section>

        <LuckyDrawBand />
      </main>

      <FeastFooter />
    </div>
  );
}
