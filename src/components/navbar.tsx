"use client";

import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useBakeryStore } from "@/store/use-bakery-store";

const NAV_LINKS = [
  { href: "#showcase", label: "HOME" },
  { href: "#editorial", label: "SIGNATURE" },
  { href: "#menu", label: "MENU" },
  { href: "#craft", label: "OUR CRAFT" },
  { href: "#reserve", label: "RESERVE" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cart = useBakeryStore((s) => s.cart);
  const setCartOpen = useBakeryStore((s) => s.setCartOpen);

  const itemCount = cart.reduce((acc, c) => acc + c.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const darkSurface = !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        darkSurface
          ? "bg-transparent text-[#f3efe6]"
          : "border-b border-[#d8cebd] bg-[#f3efe6]/92 text-[#1e1916] shadow-[0_8px_28px_rgba(30,25,22,0.06)] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#showcase" className="flex flex-col leading-none">
          <span className="font-serif text-xl font-bold tracking-[0.06em] sm:text-2xl">
            CAKE &amp; CAKE
          </span>
          <span
            className={`mt-1 text-[10px] font-medium tracking-[0.22em] uppercase ${
              darkSurface ? "text-[#f3efe6]/70" : "text-[#5f5148]"
            }`}
          >
            Patisserie &amp; Restaurant
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors ${
                darkSurface
                  ? "text-[#f3efe6]/82 hover:text-[#d49b54]"
                  : "text-[#2a211c]/85 hover:text-[#4a1410]"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open order box with ${itemCount} items`}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-5 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition-all cursor-pointer ${
              darkSurface
                ? "border-[#f3efe6]/35 bg-[#290806]/45 text-[#f3efe6] hover:border-[#d49b54] hover:bg-[#f3efe6] hover:text-[#1e1916]"
                : "border-[#1e1916]/25 bg-[#1e1916] text-[#f3efe6] hover:bg-[#4a1410]"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ORDER BOX</span>
            {itemCount > 0 && (
              <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#d49b54] px-1 text-[10px] font-bold text-[#1e1916]">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border lg:hidden cursor-pointer ${
              darkSurface
                ? "border-[#f3efe6]/35 text-[#f3efe6]"
                : "border-[#1e1916]/20 text-[#1e1916]"
            }`}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-[#f3efe6]/15 bg-[#3a0d0a] px-5 py-5 text-[#f3efe6] lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-4 py-3 text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#4a1410]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
