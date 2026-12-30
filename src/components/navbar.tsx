"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#hero", label: "HOME" },
  { href: "#ballet", label: "THE BALLET" },
  { href: "#masterpiece", label: "PLATED" },
  { href: "#menu", label: "MENU" },
  { href: "#reserve", label: "CONTACT" },
];

export type NavbarTone = "burgundy" | "cream";

export function Navbar({
  tone,
  chapterLabel,
  onOpenSearch,
}: {
  tone: NavbarTone;
  chapterLabel: string | null;
  onOpenSearch: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const onDark = tone === "burgundy";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        onDark
          ? "bg-[#5d1c12]/90 text-[#f5f0e1] backdrop-blur-md"
          : "border-b border-[#2b1b17]/12 bg-[#f5f0e1]/95 text-[#2b1b17] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#hero" className="flex flex-col leading-none">
          <span className="font-serif text-2xl font-bold tracking-[0.09em]">
            ROSSO
          </span>
          <span
            className={`mt-1 text-[9px] font-medium tracking-[0.26em] uppercase ${
              onDark ? "text-[#f5f0e1]/70" : "text-[#5f4f47]"
            }`}
          >
            Italian restaurant
          </span>
        </a>

        {/* Center morphs from nav links to dynamic chapter label during Ingredient Ballet */}
        <div className="hidden items-center justify-center md:flex">
          <AnimatePresence mode="wait">
            {chapterLabel ? (
              <motion.span
                key={chapterLabel}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className={`text-[11px] font-semibold tracking-[0.34em] uppercase ${
                  onDark ? "text-[#d49b54]" : "text-[#5d1c12]"
                }`}
              >
                {chapterLabel}
              </motion.span>
            ) : (
              <motion.nav
                key="nav-links"
                aria-label="Primary"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-8"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className={`text-[10px] font-semibold tracking-[0.24em] uppercase transition-colors ${
                      onDark
                        ? "text-[#f5f0e1]/84 hover:text-[#d49b54]"
                        : "text-[#2b1b17]/82 hover:text-[#5d1c12]"
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        {/* Right cluster: Outlined pill CTA + Square burgundy search button + Menu toggle */}
        <div className="flex items-center gap-2.5">
          <a
            href="#reserve"
            className={`hidden min-h-9 items-center rounded-full border px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors sm:inline-flex ${
              onDark
                ? "border-[#f5f0e1]/35 text-[#f5f0e1] hover:border-[#f5f0e1] hover:bg-[#f5f0e1] hover:text-[#2b1b17]"
                : "border-[#2b1b17]/30 text-[#2b1b17] hover:bg-[#2b1b17] hover:text-[#f5f0e1]"
            }`}
          >
            Book Now
          </a>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search menu dishes"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors cursor-pointer ${
              onDark
                ? "border border-[#f5f0e1]/30 bg-transparent text-[#f5f0e1] hover:bg-[#f5f0e1] hover:text-[#5d1c12]"
                : "bg-[#5d1c12] text-[#f5f0e1] hover:bg-[#46130b]"
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-md border md:hidden cursor-pointer ${
              onDark
                ? "border-[#f5f0e1]/30 text-[#f5f0e1]"
                : "border-[#2b1b17]/25 text-[#2b1b17]"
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
          className="border-t border-[#f5f0e1]/15 bg-[#46130b] px-5 py-4 text-[#f5f0e1] md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-4 py-3 text-xs font-semibold tracking-[0.22em] uppercase hover:bg-[#5d1c12]"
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
