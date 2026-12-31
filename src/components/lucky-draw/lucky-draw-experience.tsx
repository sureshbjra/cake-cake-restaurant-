"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, CalendarDays, Car, Gift, MapPin, Phone, Receipt, Sparkles, Trophy } from "lucide-react";
import { MughalLogo } from "@/components/mughlai-ornaments";
import { CarShowcase } from "@/components/lucky-draw/car-showcase";
import { RESTAURANT_INFO } from "@/data/mughlai-data";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/* Facts from the restaurant's own promotion. Nothing here is invented. */
const MIN_BILL = 3000;
const DRAW_DATE_LABEL = "17 January 2027";
const DRAW_DATE_UTC = Date.UTC(2027, 0, 17); // calendar day, read in India time

const GOLD = "#f2a922";

/** Whole days from today (India time) to the draw day. */
function daysToDraw() {
  const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
  const todayUtc = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  return Math.round((DRAW_DATE_UTC - todayUtc) / 86400000);
}

/* ───────────────────────── Confetti (2D canvas) ───────────────────────── */

function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const small = window.matchMedia("(max-width: 767px)").matches;
    const count = small ? 46 : 90;
    const colors = [GOLD, "#ffd36b", "#faf1e6", "#c0392b", "#e8b04a"];
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const bits = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: 4 + Math.random() * 7,
      vy: 0.35 + Math.random() * 0.9,
      vx: -0.3 + Math.random() * 0.6,
      r: Math.random() * Math.PI,
      vr: -0.05 + Math.random() * 0.1,
      flip: Math.random() * Math.PI,
      c: colors[Math.floor(Math.random() * colors.length)],
      round: Math.random() < 0.3,
    }));

    let raf = 0;
    let visible = true;
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.y += b.vy;
        b.x += b.vx + Math.sin(b.y * 0.01) * 0.3;
        b.r += b.vr;
        b.flip += 0.06;
        if (b.y > h + 12) {
          b.y = -12;
          b.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.scale(1, Math.cos(b.flip)); // turning in 3D
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = b.c;
        if (b.round) {
          ctx.beginPath();
          ctx.arc(0, 0, b.s * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        }
        ctx.restore();
      }
      if (visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/* ───────────────────────── 3D lucky-draw ticket ───────────────────────── */

const EDGE_LAYERS = 10;

function Ticket3D() {
  const [flipped, setFlipped] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [18, -18]), { stiffness: 120, damping: 16 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-26, 26]), { stiffness: 120, damping: 16 });
  const shineX = useTransform(mx, [-1, 1], ["0%", "100%"]);
  const shine = useTransform(shineX, (x) => `radial-gradient(circle at ${x} 30%, rgba(255,255,255,0.55), transparent 45%)`);
  const flip = useSpring(0, { stiffness: 70, damping: 14 });
  const rotY = useTransform([ry, flip], ([a, b]: number[]) => a + b);

  useEffect(() => {
    flip.set(flipped ? 180 : 0);
  }, [flipped, flip]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Tilt with the phone (Android gives this without asking).
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(Math.max(-1, Math.min(1, e.gamma / 30)));
      my.set(Math.max(-1, Math.min(1, (e.beta - 40) / 30)));
    };
    const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (D && typeof D.requestPermission !== "function") {
      window.addEventListener("deviceorientation", onTilt);
      return () => window.removeEventListener("deviceorientation", onTilt);
    }
  }, [mx, my]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const face =
    "absolute inset-0 overflow-hidden rounded-[22px] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

  return (
    <div
      className="relative mx-auto aspect-[1.62/1] w-full max-w-[520px] touch-pan-y select-none [perspective:1100px]"
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.button
        type="button"
        aria-label={flipped ? "Show the front of the lucky draw ticket" : "Turn the lucky draw ticket over"}
        onClick={() => setFlipped((f) => !f)}
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        style={{ rotateX: rx, rotateY: rotY, transformStyle: "preserve-3d" }}
        className="relative block h-full w-full cursor-pointer"
      >
        {/* Thickness: stacked gold layers give the card a real edge when it turns */}
        {Array.from({ length: EDGE_LAYERS }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute inset-0 rounded-[22px]"
            style={{
              transform: `translateZ(${4 - i}px)`,
              background: i % 2 ? "#b77a12" : "#d99a1f",
            }}
          />
        ))}

        {/* Front */}
        <span className={face} style={{ transform: "translateZ(5px)" }}>
          <span className="absolute inset-0 bg-[linear-gradient(135deg,#ffe08a_0%,#f2a922_38%,#c9850f_62%,#ffd36b_100%)]" />
          <span className="absolute inset-[10px] rounded-[16px] border-2 border-dashed border-[#5a1a10]/35" />
          <span className="absolute inset-0 flex">
            <span className="flex flex-1 flex-col justify-between p-[6%] text-left text-[#3a120c]">
              <span className="flex items-center gap-2 text-[clamp(9px,2.2vw,12px)] font-bold tracking-[0.28em] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Cake &amp; Cake Lucky Draw
              </span>
              <span>
                <span className="block font-serif text-[clamp(13px,3.4vw,20px)] font-semibold italic">Bumper Prize</span>
                <span className="block font-serif text-[clamp(30px,8.6vw,58px)] leading-[0.95] font-bold">Win a Car</span>
              </span>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[clamp(10px,2.4vw,13px)] font-semibold">
                <span>Bill over ₹{MIN_BILL.toLocaleString("en-IN")}</span>
                <span className="h-1 w-1 rounded-full bg-[#3a120c]/60" />
                <span>Draw {DRAW_DATE_LABEL}</span>
              </span>
            </span>
            {/* Stub */}
            <span className="relative flex w-[27%] flex-col items-center justify-center gap-2 border-l-2 border-dashed border-[#5a1a10]/40 text-[#3a120c]">
              <span className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-[#2a0d10]" />
              <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-[#2a0d10]" />
              <Car className="h-[clamp(28px,7vw,46px)] w-[clamp(28px,7vw,46px)]" strokeWidth={1.6} aria-hidden="true" />
              <span className="font-serif text-[clamp(16px,4.2vw,26px)] font-bold">17</span>
              <span className="-mt-2 text-[clamp(8px,2vw,11px)] font-bold tracking-[0.25em] uppercase">Jan 2027</span>
            </span>
          </span>
          <motion.span aria-hidden="true" className="absolute inset-0 mix-blend-soft-light" style={{ background: shine }} />
        </span>

        {/* Back */}
        <span
          className={face}
          style={{ transform: "rotateY(180deg) translateZ(5px)" }}
        >
          <span className="absolute inset-0 bg-[linear-gradient(135deg,#5a1119_0%,#3f0d12_55%,#24090b_100%)]" />
          <span className="absolute inset-[10px] rounded-[16px] border-2 border-dashed border-[#f2a922]/40" />
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-[8%] text-center text-[#faf1e6]">
            <Trophy className="h-9 w-9 text-[#f2a922]" aria-hidden="true" />
            <span className="font-serif text-[clamp(20px,5.4vw,34px)] leading-tight font-bold">
              Don&apos;t miss your chance to win
            </span>
            <span className="text-[clamp(11px,2.8vw,15px)] font-semibold text-[#f2a922]">
              Call {RESTAURANT_INFO.phone}
            </span>
          </span>
        </span>
      </motion.button>
      <span className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 text-[11px] font-semibold tracking-[0.2em] whitespace-nowrap text-[#faf1e6]/55 uppercase">
        Tap the ticket to turn it
      </span>
    </div>
  );
}

/* ───────────────────────── Page ───────────────────────── */

const STEPS = [
  {
    icon: MapPin,
    title: "Visit Cake & Cake",
    body: `We're ${RESTAURANT_INFO.address.charAt(0).toLowerCase()}${RESTAURANT_INFO.address.slice(1)}.`,
  },
  {
    icon: Receipt,
    title: `Make your bill over ₹${MIN_BILL.toLocaleString("en-IN")}`,
    body: `When your bill is over ₹${MIN_BILL.toLocaleString("en-IN")}, it enters our lucky draw.`,
  },
  {
    icon: CalendarDays,
    title: "Wait for the draw",
    body: `The bumper prize draw is on ${DRAW_DATE_LABEL}.`,
  },
  {
    icon: Car,
    title: "Win a car",
    body: "The bumper prize is a car. Call us for the full details of the draw.",
  },
];

const MARQUEE = ["Bumper Prize", "Win a Car", `Bill over ₹${MIN_BILL.toLocaleString("en-IN")}`, "17 Jan 2027", "Don't Miss Your Chance"];

export function LuckyDrawExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    // Read the clock after hydration so the static HTML stays the same for everyone.
    const id = requestAnimationFrame(() => setDays(daysToDraw()));
    return () => cancelAnimationFrame(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" },
        (ctx) => {
          const { motion: ok, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!ok) return;

          // Hero: letters drop in, then the rest fades up.
          const title = document.querySelector<HTMLElement>("[data-ld-title]");
          if (title) {
            SplitText.create(title, {
              type: "chars,words",
              mask: "words",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.chars, {
                  yPercent: 120,
                  rotateX: -80,
                  opacity: 0,
                  duration: 1,
                  ease: "back.out(1.6)",
                  stagger: 0.035,
                  delay: 0.15,
                }),
            });
          }
          gsap.from("[data-ld-fade]", { y: 26, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.5 });
          gsap.from("[data-ld-ticket]", { scale: 0.6, rotateY: -60, rotateX: 25, opacity: 0, duration: 1.6, ease: "expo.out", delay: 0.25 });

          // Ticket swings away as you scroll past the hero.
          gsap.to("[data-ld-ticket]", {
            rotateY: 38,
            rotateX: -14,
            y: 120,
            scale: 0.86,
            ease: "none",
            scrollTrigger: { trigger: "[data-ld-hero]", start: "top top", end: "bottom top", scrub: 0.6 },
          });
          gsap.to("[data-ld-copy]", {
            yPercent: -25,
            opacity: 0.15,
            ease: "none",
            scrollTrigger: { trigger: "[data-ld-hero]", start: "top top", end: "bottom top", scrub: 0.6 },
          });

          // Marquee rows run with the scroll.
          gsap.utils.toArray<HTMLElement>("[data-ld-marquee]").forEach((row) => {
            const rev = row.dataset.ldMarquee === "rev";
            gsap.fromTo(
              row,
              { xPercent: rev ? -50 : 0 },
              { xPercent: rev ? 0 : -50, ease: "none", duration: 26, repeat: -1 }
            );
          });

          // Steps flip up in 3D one after another.
          gsap.utils.toArray<HTMLElement>("[data-ld-step]").forEach((card, i) => {
            gsap.fromTo(
              card,
              { rotateX: -75, y: 90, opacity: 0, transformOrigin: "50% 100%" },
              {
                rotateX: 0,
                y: 0,
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: { trigger: card, start: "top 92%", end: "top 55%", scrub: 0.6 },
                delay: i * 0.05,
              }
            );
          });
          gsap.fromTo(
            "[data-ld-line]",
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              transformOrigin: "50% 0%",
              scrollTrigger: { trigger: "[data-ld-steps]", start: "top 70%", end: "bottom 60%", scrub: 0.6 },
            }
          );

          // Pinned numbers: ₹0 → ₹3000, then the date, then the car.
          const counter = { v: 0 };
          const amount = document.querySelector<HTMLElement>("[data-ld-amount]");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: "[data-ld-stats]",
              start: "top top",
              end: desktop ? "+=1800" : "+=1500",
              scrub: 0.8,
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
            },
          });
          tl.fromTo("[data-ld-slide='0']", { opacity: 0, scale: 0.7, rotateX: 40 }, { opacity: 1, scale: 1, rotateX: 0, duration: 0.6 })
            .to(counter, {
              v: MIN_BILL,
              duration: 1.2,
              ease: "power1.out",
              onUpdate: () => {
                if (amount) amount.textContent = `₹${Math.round(counter.v).toLocaleString("en-IN")}`;
              },
            }, "<")
            .to("[data-ld-slide='0']", { opacity: 0, scale: 1.25, rotateX: -35, duration: 0.6 }, "+=0.4")
            .fromTo("[data-ld-slide='1']", { opacity: 0, scale: 0.7, rotateY: -50 }, { opacity: 1, scale: 1, rotateY: 0, duration: 0.7 }, "<0.2")
            .to("[data-ld-slide='1']", { opacity: 0, scale: 1.25, rotateY: 40, duration: 0.6 }, "+=0.5")
            .fromTo("[data-ld-slide='2']", { opacity: 0, scale: 0.6, z: -300 }, { opacity: 1, scale: 1, z: 0, duration: 0.8 }, "<0.2")
            .to("[data-ld-progress]", { scaleX: 1, ease: "none", duration: tl.duration() }, 0);

          // Final call-to-action rises in.
          gsap.from("[data-ld-cta] > *", {
            y: 50,
            opacity: 0,
            stagger: 0.12,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: "[data-ld-cta]", start: "top 80%" },
          });
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  const daysText =
    days === null
      ? null
      : days > 1
        ? `${days} days to go`
        : days === 1
          ? "The draw is tomorrow"
          : days === 0
            ? "The draw is today"
            : `The draw took place on ${DRAW_DATE_LABEL}`;

  return (
    <div ref={root} className="flex min-h-full flex-col bg-[#1d0e0a] text-[#faf1e6]">
      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#faf1e6]/10 bg-[#1d0e0a]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label="Cake & Cake home">
            <MughalLogo light />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-[#faf1e6]/80 hover:text-[#f2a922] sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Home
            </Link>
            <a
              href={RESTAURANT_INFO.phoneHref}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#f2a922] px-4 text-xs font-bold text-[#26130e] sm:text-sm"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {RESTAURANT_INFO.phone}
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        data-ld-hero
        className="relative overflow-hidden bg-[radial-gradient(circle_at_70%_40%,#7a1520_0%,#3f0d12_45%,#1d0e0a_100%)]"
      >
        <Confetti />
        <CarShowcase />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[120vmax] w-[120vmax] -translate-x-1/2 -translate-y-1/2 animate-[spin_60s_linear_infinite] opacity-[0.08]"
          style={{ background: `repeating-conic-gradient(${GOLD} 0deg 6deg, transparent 6deg 18deg)` }}
        />
        <main
          id="main-content"
          className="relative z-10 mx-auto grid min-h-[100svh] max-w-7xl items-center gap-12 px-5 pt-[310px] pb-24 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:pt-28 lg:pb-[300px] xl:pb-[260px]"
        >
          <div data-ld-copy className="lg:col-span-6">
            <p
              data-ld-fade
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f2a922]/40 bg-[#f2a922]/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#f2a922] uppercase"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              Bumper Prize Lucky Draw
            </p>
            <h1
              data-ld-title
              className="font-serif text-[3.4rem] leading-[1] font-bold tracking-tight [perspective:600px] sm:text-7xl lg:text-[5.6rem]"
            >
              <span className="text-white">Win a </span>
              <span className="text-[#f2a922]">Car</span>
              <span className="text-white"> This January.</span>
            </h1>
            <p data-ld-fade className="mt-6 max-w-md text-base leading-relaxed text-[#f5eae0]/85 sm:text-lg">
              Spend over ₹{MIN_BILL.toLocaleString("en-IN")} at Cake &amp; Cake, {RESTAURANT_INFO.town}, and your bill goes into
              our lucky draw.
            </p>
            <div data-ld-fade className="mt-7 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#faf1e6]/10 px-4 py-2 text-sm font-semibold">
                <CalendarDays className="h-4 w-4 text-[#f2a922]" aria-hidden="true" />
                Draw on {DRAW_DATE_LABEL}
              </span>
              {daysText && (
                <motion.span
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="inline-flex items-center rounded-full border border-[#f2a922]/50 px-4 py-2 text-sm font-bold text-[#f2a922]"
                >
                  {daysText}
                </motion.span>
              )}
            </div>
            <div data-ld-fade className="mt-9 flex flex-wrap items-center gap-3">
              <motion.a
                href={RESTAURANT_INFO.phoneHref}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#f2a922] px-7 text-sm font-bold text-[#26130e] shadow-[0_12px_36px_rgba(242,169,34,0.4)]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call {RESTAURANT_INFO.phone}
              </motion.a>
              <a
                href="#how"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#faf1e6]/30 px-7 text-sm font-semibold hover:border-[#f2a922] hover:text-[#f2a922]"
              >
                How it works
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 [perspective:1200px]">
            <div data-ld-ticket className="[transform-style:preserve-3d]">
              <Ticket3D />
            </div>
          </div>
        </main>
      </section>

      {/* Marquee */}
      <section aria-label="Lucky draw highlights" className="relative overflow-hidden bg-[#faf1e6] py-8">
        <div className="-mx-4 -rotate-2 bg-[#f2a922] py-4">
          <div className="flex w-max" data-ld-marquee="fwd">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                {MARQUEE.map((w) => (
                  <span key={w} className="flex items-center gap-6 px-6 font-serif text-2xl font-bold whitespace-nowrap text-[#3a120c] italic sm:text-3xl">
                    {w}
                    <span className="text-base not-italic">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="-mx-4 mt-3 rotate-1 bg-[#4a0e14] py-3">
          <div className="flex w-max" data-ld-marquee="rev">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center" aria-hidden="true">
                {[...MARQUEE, ...MARQUEE].map((w, i) => (
                  <span key={`${w}${i}`} className="flex items-center gap-5 px-5 text-sm font-semibold tracking-[0.25em] whitespace-nowrap text-[#faf1e6]/85 uppercase">
                    {w}
                    <span className="text-[#f2a922]">◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative bg-[#faf1e6] py-24 text-[#241410] sm:py-32">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <p className="text-center text-xs font-bold tracking-[0.3em] text-[#a3161f] uppercase">How it works</p>
          <h2 className="mt-3 text-center font-serif text-4xl font-bold sm:text-5xl">Four simple steps</h2>
          <div data-ld-steps className="relative mt-16 [perspective:1000px]">
            <span
              data-ld-line
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-7 w-0.5 bg-gradient-to-b from-[#f2a922] to-[#a3161f] sm:left-1/2"
            />
            <ol className="flex flex-col gap-8">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li
                  key={title}
                  data-ld-step
                  className={`relative flex items-start gap-5 pl-0 sm:w-1/2 ${i % 2 ? "sm:ml-auto sm:pl-12" : "sm:pr-12 sm:text-right sm:flex-row-reverse"}`}
                >
                  <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#4a0e14] text-[#f2a922] shadow-[0_14px_30px_rgba(74,14,20,0.35)]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="rounded-2xl bg-white p-6 shadow-[0_18px_40px_rgba(38,19,14,0.08)]">
                    <span className="text-xs font-bold tracking-[0.25em] text-[#a3161f] uppercase">Step {i + 1}</span>
                    <h3 className="mt-1 font-serif text-2xl font-bold">{title}</h3>
                    <p className="mt-2 text-[#5b4038]">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Pinned numbers */}
      <section
        data-ld-stats
        aria-label="Lucky draw at a glance"
        className="relative h-[100svh] overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#5a1119_0%,#2a0d10_60%,#1d0e0a_100%)]"
      >
        <div className="absolute inset-0 flex items-center justify-center [perspective:1000px]">
          <div data-ld-slide="0" className="absolute text-center">
            <p className="text-xs font-bold tracking-[0.3em] text-[#f5eae0]/70 uppercase">Bill over</p>
            <p data-ld-amount className="font-serif text-[22vw] leading-none font-bold text-[#f2a922] sm:text-[13rem]">
              ₹{MIN_BILL.toLocaleString("en-IN")}
            </p>
            <p className="mt-2 text-lg text-[#f5eae0]/85">enters the lucky draw</p>
          </div>
          <div data-ld-slide="1" className="absolute text-center opacity-0">
            <p className="text-xs font-bold tracking-[0.3em] text-[#f5eae0]/70 uppercase">Draw date</p>
            <p className="font-serif text-[26vw] leading-none font-bold text-white sm:text-[14rem]">17</p>
            <p className="font-serif text-3xl font-bold text-[#f2a922] sm:text-5xl">January 2027</p>
          </div>
          <div data-ld-slide="2" className="absolute text-center opacity-0">
            <Car className="mx-auto h-[30vw] max-h-56 w-[30vw] max-w-56 text-[#f2a922]" strokeWidth={1.2} aria-hidden="true" />
            <p className="mt-2 font-serif text-5xl font-bold sm:text-7xl">Bumper prize</p>
            <p className="mt-2 text-lg text-[#f5eae0]/85">Win it in our lucky draw</p>
          </div>
        </div>
        <span
          data-ld-progress
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 bg-[#f2a922]"
        />
      </section>

      {/* Call to action */}
      <section className="relative overflow-hidden bg-[#f2a922] py-24 text-[#26130e] sm:py-28">
        <div data-ld-cta className="relative mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
          <Trophy className="h-12 w-12" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-4xl font-bold sm:text-6xl">Don&apos;t miss your chance to win</h2>
          <p className="mt-4 max-w-xl text-lg">
            Come to Cake &amp; Cake, {RESTAURANT_INFO.address.charAt(0).toLowerCase()}
            {RESTAURANT_INFO.address.slice(1)}. Call us for the full details of the draw.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={RESTAURANT_INFO.phoneHref}
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#26130e] px-8 text-sm font-bold text-[#faf1e6]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {RESTAURANT_INFO.phone}
            </a>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#26130e] px-8 text-sm font-bold"
            >
              See our menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#1d0e0a] py-10 text-center text-sm text-[#f5eae0]/70">
        <p className="flex items-center justify-center gap-2">
          <MapPin className="h-4 w-4 text-[#f2a922]" aria-hidden="true" />
          {RESTAURANT_INFO.address}
        </p>
        <p className="mt-3">© 2026 Cake &amp; Cake. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
