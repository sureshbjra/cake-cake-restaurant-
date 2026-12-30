"use client";

import { useEffect, useState } from "react";
import { Menu, Search, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#hero", label: "HOME" },
  { href: "#signature", label: "STORY" },
  { href: "#menu", label: "MENU" },
  { href: "#reserve", label: "RESERVE" },
];

export function Navbar({
  onOpenSearch,
}: {
  onOpenSearch: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onDark = !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        onDark
          ? "bg-transparent text-[#f3efe6]"
          : "border-b border-[#1e1916]/12 bg-[#f3efe6]/94 text-[#1e1916] shadow-[0_8px_28px_rgba(30,25,22,0.06)] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-14">
        <a href="#hero" className="flex flex-col leading-none">
          <span className="font-serif text-2xl font-bold tracking-[0.09em]">
            ROSSO
          </span>
          <span
            className={`mt-1 text-[9px] font-medium tracking-[0.26em] uppercase ${
              onDark ? "text-[#f3efe6]/68" : "text-[#5f5148]"
            }`}
          >
            Italian restaurant
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-10 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors ${
                onDark
                  ? "text-[#f3efe6]/84 hover:text-[#d49b54]"
                  : "text-[#2a211c]/82 hover:text-[#4a1410]"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search menu dishes"
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[11px] font-semibold tracking-[0.2em] uppercase transition-all cursor-pointer ${
              onDark
                ? "border-[#f3efe6]/30 bg-[#290806]/55 text-[#f3efe6] hover:border-[#f3efe6] hover:bg-[#f3efe6] hover:text-[#1e1916]"
                : "border-[#1e1916]/25 bg-[#1e1916] text-[#f3efe6] hover:bg-[#4a1410]"
            }`}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border md:hidden cursor-pointer ${
              onDark
                ? "border-[#f3efe6]/30 text-[#f3efe6]"
                : "border-[#1e1916]/25 text-[#1e1916]"
            }`}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-[#f3efe6]/15 bg-[#3a0d0a] px-6 py-4 text-[#f3efe6] md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-4 py-3 text-xs font-semibold tracking-[0.22em] uppercase hover:bg-[#4a1410]"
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
