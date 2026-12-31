"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { MughalLogo } from "@/components/mughlai-ornaments";
import { CarShowcase } from "@/components/lucky-draw/car-showcase";
import { RESTAURANT_INFO } from "@/data/mughlai-data";
import type { FeastItem } from "@/data/feast-data";
import { cn, formatINR, withBasePath } from "@/lib/utils";

/** A real photo. If the file isn't there yet, a warm gradient shows instead of a broken image. */
export function Photo({
  src,
  alt,
  className,
  imgClassName,
  eager,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  style?: CSSProperties;
}) {
  const [missing, setMissing] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-[radial-gradient(circle_at_40%_35%,#6b3a22,#2a140c)]", className)} style={style}>
      {!missing && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={withBasePath(src)}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setMissing(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}

export function FeastHeader({ dark = true }: { dark?: boolean }) {
  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md",
        dark ? "border-[#faf1e6]/10 bg-[#140806]/75" : "border-[#26130e]/10 bg-[#faf1e6]/80",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Cake & Cake home">
          <MughalLogo light={dark} />
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Pages">
          <Link
            href="/cake/"
            className="hidden min-h-10 items-center rounded-full px-3 text-sm font-medium text-[#faf1e6]/80 hover:text-[#f2a922] md:inline-flex"
          >
            Cakes
          </Link>
          <Link
            href="/restaurant/"
            className="hidden min-h-10 items-center rounded-full px-3 text-sm font-medium text-[#faf1e6]/80 hover:text-[#f2a922] md:inline-flex"
          >
            Biryani
          </Link>
          <Link
            href="/lucky-draw/"
            className="hidden min-h-10 items-center rounded-full px-3 text-sm font-medium text-[#faf1e6]/80 hover:text-[#f2a922] md:inline-flex"
          >
            Lucky Draw
          </Link>
          <a
            href={RESTAURANT_INFO.phoneHref}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#f2a922] px-4 text-xs font-bold text-[#26130e] sm:text-sm"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {RESTAURANT_INFO.phone}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function CallButton({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <a
      href={RESTAURANT_INFO.phoneHref}
      className={cn(
        "inline-flex min-h-12 items-center gap-2 rounded-full bg-[#f2a922] px-6 text-sm font-bold text-[#26130e] shadow-[0_10px_40px_-10px_rgba(242,169,34,0.7)] transition-transform hover:-translate-y-0.5",
        className,
      )}
    >
      <Phone className="h-4 w-4" aria-hidden="true" />
      {children ?? `Call ${RESTAURANT_INFO.phone}`}
    </a>
  );
}

export function PriceLine({ item, dark }: { item: FeastItem; dark?: boolean }) {
  if (item.price === null) {
    return (
      <a href={RESTAURANT_INFO.phoneHref} className={cn("text-sm font-semibold underline underline-offset-4", dark ? "text-[#f2a922]" : "text-[#6b121b]")}>
        Call for today&apos;s price
      </a>
    );
  }
  if (item.options?.length) {
    return (
      <p className={cn("text-sm font-semibold", dark ? "text-[#faf1e6]" : "text-[#26130e]")}>
        {item.options.map((o, i) => (
          <span key={o.label}>
            {i > 0 && <span className="mx-1.5 opacity-40">·</span>}
            {o.label} <span className={dark ? "text-[#f2a922]" : "text-[#6b121b]"}>{formatINR(o.price)}</span>
          </span>
        ))}
      </p>
    );
  }
  return <p className={cn("font-serif text-2xl font-bold", dark ? "text-[#f2a922]" : "text-[#6b121b]")}>{formatINR(item.price)}</p>;
}

/** The lucky draw band with the car that drives in and parks on the turntable. */
export function LuckyDrawBand() {
  return (
    <section
      aria-label="Lucky draw"
      className="relative min-h-[100svh] overflow-hidden bg-[radial-gradient(circle_at_70%_40%,#7a1520_0%,#3f0d12_45%,#1d0e0a_100%)] text-[#faf1e6]"
    >
      <CarShowcase />
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-5 pt-[310px] pb-20 sm:px-8 lg:px-12 lg:pt-24 lg:pb-[320px]">
        <p className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">Bumper prize lucky draw</p>
        <h2 className="mt-3 max-w-xl font-serif text-5xl leading-[1.05] font-bold sm:text-6xl">
          Win a <span className="text-[#f2a922]">car</span> this January.
        </h2>
        <p className="mt-4 max-w-md text-lg text-[#faf1e6]/85">
          Spend over ₹3,000 at Cake &amp; Cake and your bill goes into our lucky draw. The draw is on 17 January 2027.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <CallButton />
          <Link
            href="/lucky-draw/"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#faf1e6]/30 px-6 text-sm font-semibold hover:border-[#f2a922] hover:text-[#f2a922]"
          >
            See the lucky draw
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FeastFooter() {
  return (
    <footer className="bg-[#140806] px-5 py-10 text-center text-sm text-[#faf1e6]/75">
      <p className="inline-flex items-center gap-2">
        <MapPin className="h-4 w-4 text-[#f2a922]" aria-hidden="true" />
        {RESTAURANT_INFO.address}
      </p>
      <p className="mt-2">
        <a href={RESTAURANT_INFO.phoneHref} className="font-semibold text-[#f2a922]">
          {RESTAURANT_INFO.phone}
        </a>
      </p>
      <p className="mt-4 text-xs text-[#faf1e6]/55">© 2026 Cake &amp; Cake. All Rights Reserved.</p>
    </footer>
  );
}

/* ───────── Small drawn garnishes (no photos, no AI) ───────── */

export function Sprinkle({ color, style, className }: { color: string; style?: CSSProperties; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute block h-2 w-6 rounded-full shadow-sm", className)}
      style={{ background: `linear-gradient(180deg, ${color}, color-mix(in srgb, ${color} 70%, black))`, ...style }}
    />
  );
}

export function Strawberry({ size = 56, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 72"
      width={size}
      height={size * 1.125}
      className={cn("pointer-events-none absolute drop-shadow-[0_8px_14px_rgba(0,0,0,0.25)]", className)}
      style={style}
    >
      <defs>
        <radialGradient id="sb-body" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ff6b6b" />
          <stop offset="55%" stopColor="#d7192f" />
          <stop offset="100%" stopColor="#8e0c1c" />
        </radialGradient>
      </defs>
      <path d="M32 70C16 60 4 40 6 26 8 16 20 12 32 14 44 12 56 16 58 26 60 40 48 60 32 70Z" fill="url(#sb-body)" />
      {[
        [20, 28], [32, 26], [44, 28], [16, 40], [28, 38], [40, 40], [50, 38], [22, 50], [34, 50], [44, 50], [30, 60],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.4" ry="2.2" fill="#ffd66b" opacity="0.9" />
      ))}
      <path d="M32 16 22 6 30 10 32 2 34 10 42 6Z" fill="#3f8f3a" />
      <ellipse cx="22" cy="24" rx="6" ry="3" fill="#fff" opacity="0.25" transform="rotate(-30 22 24)" />
    </svg>
  );
}

export function Cardamom({ size = 40, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 60" width={size} height={size * 1.5} className={cn("pointer-events-none absolute", className)} style={style}>
      <defs>
        <linearGradient id="cd-pod" x1="0" x2="1">
          <stop offset="0%" stopColor="#5d7f2e" />
          <stop offset="50%" stopColor="#9bbf5a" />
          <stop offset="100%" stopColor="#5d7f2e" />
        </linearGradient>
      </defs>
      <path d="M20 4C30 14 33 30 28 46 25 54 15 54 12 46 7 30 10 14 20 4Z" fill="url(#cd-pod)" />
      <path d="M20 8C22 24 22 38 20 52M15 14C14 26 14 38 16 48M25 14C26 26 26 38 24 48" stroke="#4a6624" strokeWidth="1" fill="none" opacity="0.6" />
    </svg>
  );
}

export function Cinnamon({ size = 90, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 30" width={size} height={size / 4} className={cn("pointer-events-none absolute", className)} style={style}>
      <defs>
        <linearGradient id="cn-bark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#b8703a" />
          <stop offset="50%" stopColor="#8a4a22" />
          <stop offset="100%" stopColor="#5c2f15" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="112" height="22" rx="11" fill="url(#cn-bark)" />
      <ellipse cx="112" cy="15" rx="5" ry="10" fill="#6b3a1a" />
      <path d="M110 9c-4 2-4 10 0 12" stroke="#c98a52" strokeWidth="1.5" fill="none" />
      <path d="M14 10H96M20 19H90" stroke="#5c2f15" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

export function StarAnise({ size = 50, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-30 -30 60 60" width={size} height={size} className={cn("pointer-events-none absolute", className)} style={style}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}>
          <path d="M0 -4C5 -10 6 -22 0 -27-6 -22-5 -10 0 -4Z" fill="#7a3b1c" stroke="#4a210d" strokeWidth="1" />
          <ellipse cx="0" cy="-15" rx="2" ry="3.4" fill="#c98a52" />
        </g>
      ))}
      <circle r="4" fill="#4a210d" />
    </svg>
  );
}

export function MintLeaf({ size = 36, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 60" width={size} height={size * 1.5} className={cn("pointer-events-none absolute", className)} style={style}>
      <path d="M20 58C6 44 2 26 8 12 12 4 28 4 32 12 38 26 34 44 20 58Z" fill="#3d9a4a" />
      <path d="M20 56V10M20 22 11 16M20 32 9 26M20 42 12 38M20 22 29 16M20 32 31 26M20 42 28 38" stroke="#2a6f33" strokeWidth="1.4" fill="none" />
    </svg>
  );
}
