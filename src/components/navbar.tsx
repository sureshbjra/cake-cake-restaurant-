"use client";

import { useState } from "react";
import { CakeSlice, Menu, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBakeryStore } from "@/store/use-bakery-store";

const NAV_LINKS = [
  { href: "#showcase", label: "3D Showcase" },
  { href: "#menu", label: "Menu" },
  { href: "#story", label: "Our Craft" },
  { href: "#reserve", label: "Reserve" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const cart = useBakeryStore((s) => s.cart);
  const setCartOpen = useBakeryStore((s) => s.setCartOpen);

  const itemCount = cart.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/88 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
            <CakeSlice className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-lg font-bold tracking-tight text-foreground">
              Cake &amp; Cake
            </span>
            <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
              Restaurant &amp; Patisserie
            </span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-foreground/85 transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCartOpen(true)}
            className="min-h-10 px-4"
            aria-label={`Open order box with ${itemCount} items`}
          >
            <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Order Box</span>
            {itemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                {itemCount}
              </span>
            )}
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground md:hidden cursor-pointer"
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
          className="border-t border-border bg-card px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-3 text-base font-semibold text-foreground hover:bg-muted"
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
