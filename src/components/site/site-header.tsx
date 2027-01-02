"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { Menu, Phone, ShoppingBag, UserRound, X } from "lucide-react";
import { MughalLogo } from "@/components/mughlai-ornaments";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { cartCount, useCart, useHydrated } from "@/store/cart";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/menu?kitchen=juice-bar", label: "Juice Bar" },
  { href: "/lucky-draw", label: "Lucky Draw" },
  { href: "/#visit", label: "Visit us" },
];

export function SiteHeader({ overHero = false }: { overHero?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(lines) : 0;
  const badge = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (count && badge.current) gsap.fromTo(badge.current, { scale: 1.6 }, { scale: 1, duration: 0.5, ease: "elastic.out(1,0.4)" });
  }, [count]);

  useEffect(() => {
    if (!navOpen || !panel.current) return;
    const items = panel.current.querySelectorAll("[data-nav-item]");
    gsap.fromTo(items, { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: "power3.out" });
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [navOpen]);

  const solid = scrolled || !overHero;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          solid ? "bg-[#26130e]/88 py-2 shadow-[0_10px_30px_rgba(0,0,0,.25)] backdrop-blur-xl" : "bg-transparent py-4"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" aria-label="Cake & Cake home" className="shrink-0">
            <MughalLogo light />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold text-[#faf1e6]/85 transition hover:bg-white/10 hover:text-white",
                  pathname === l.href && "bg-white/10 text-white"
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={SITE.phoneHref}
              className="hidden items-center gap-2 rounded-full border border-[#f2a922]/50 px-4 py-2 text-sm font-semibold text-[#f2a922] sm:inline-flex"
            >
              <Phone className="h-4 w-4" aria-hidden /> {SITE.phone}
            </a>
            <Link
              href="/account"
              aria-label="Your account and orders"
              className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-[#faf1e6] transition hover:bg-white/20"
            >
              <UserRound className="h-5 w-5" />
            </Link>
            <button
              type="button"
              data-cart-target
              onClick={() => setOpen(true)}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-[#f2a922] text-[#26130e] shadow-[0_8px_24px_rgba(242,169,34,.35)]"
              aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span
                  ref={badge}
                  className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#6b121b] px-1 text-[11px] font-bold text-white ring-2 ring-[#26130e]"
                >
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-[#faf1e6] lg:hidden"
              aria-label="Open menu"
              aria-expanded={navOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {navOpen && (
        <div
          ref={panel}
          className="fixed inset-0 z-[60] flex flex-col bg-[radial-gradient(circle_at_80%_0%,#6b121b,#26130e_60%)] px-6 pt-5 pb-10 text-[#faf1e6] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div className="flex items-center justify-between">
            <MughalLogo light />
            <button
              type="button"
              onClick={() => setNavOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-full bg-white/10"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-12 flex flex-col gap-2" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                data-nav-item
                href={l.href}
                onClick={() => setNavOpen(false)}
                className="font-serif text-4xl font-bold tracking-tight text-[#faf1e6] hover:text-[#f2a922]"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-3" data-nav-item>
            <a href={SITE.phoneHref} className="flex items-center justify-center gap-2 rounded-full bg-[#f2a922] py-4 font-bold text-[#26130e]">
              <Phone className="h-5 w-5" /> Call {SITE.phone}
            </a>
            <p className="text-center text-sm text-[#faf1e6]/80">{SITE.address}</p>
          </div>
        </div>
      )}
    </>
  );
}
