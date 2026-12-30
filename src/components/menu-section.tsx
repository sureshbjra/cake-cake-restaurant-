"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
} from "@/data/bakery-data";
import { formatINR } from "@/lib/utils";
import { useBakeryStore } from "@/store/use-bakery-store";

export function MenuSection() {
  const [activeCategory, setActiveCategory] =
    useState<MenuCategory>("signature-cakes");
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const addToCart = useBakeryStore((s) => s.addToCart);
  const setCartOpen = useBakeryStore((s) => s.setCartOpen);

  const visibleItems = MENU_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  const handleAdd = (item: MenuItem) => {
    addToCart(item);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === item.id ? null : curr));
    }, 1100);
    setCartOpen(true);
  };

  return (
    <section
      id="menu"
      className="relative scroll-mt-20 border-t border-[#d8cebd] bg-[#ede6d8] text-[#1e1916]"
    >
      {/* Left vertical editorial marker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-4 hidden flex-col items-center gap-4 text-[#1e1916]/40 xl:flex"
      >
        <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
          SECTION 03
        </span>
        <span className="h-10 w-px bg-[#1e1916]/25" />
        <span className="font-serif text-sm font-semibold">03</span>
      </div>

      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:px-12">
        <div className="reveal-item flex flex-col items-start justify-between gap-6 border-b border-[#1e1916]/15 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#4a1410]">
              THE MENU
            </p>
            <h2 className="mt-3 font-serif text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Crafted for slow evenings.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Menu categories"
            className="flex flex-wrap gap-5"
          >
            {MENU_CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`relative pb-2 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#4a1410]"
                      : "text-[#5f5148] hover:text-[#1e1916]"
                  }`}
                >
                  {category.label}
                  {isActive && (
                    <motion.span
                      layoutId="editorialMenuUnderline"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#4a1410]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.ul
            key={activeCategory}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="mt-8 grid gap-x-12 gap-y-2 md:grid-cols-2"
          >
            {visibleItems.map((item) => {
              const added = recentlyAddedId === item.id;
              return (
                <motion.li
                  key={item.id}
                  whileHover={{ x: 6 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="group flex flex-col justify-between gap-4 border-b border-[#1e1916]/15 py-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif text-2xl font-semibold text-[#1e1916] transition-colors group-hover:text-[#4a1410]">
                          {item.name}
                        </h3>
                        {item.isBestseller && (
                          <span className="rounded-full bg-[#4a1410] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#f3efe6]">
                            Signature
                          </span>
                        )}
                        {item.isEggless && (
                          <span className="rounded-full border border-[#1f6231]/35 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1f6231]">
                            Eggless
                          </span>
                        )}
                      </div>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5f5148]">
                        {item.description}
                      </p>
                    </div>
                    <p className="shrink-0 font-serif text-2xl font-semibold text-[#4a1410]">
                      {formatINR(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#5f5148]">
                      {item.serves ?? "Prepared fresh to order"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition-all cursor-pointer active:scale-95 ${
                        added
                          ? "border-[#1f6231] bg-[#1f6231] text-[#f3efe6]"
                          : "border-[#1e1916]/25 bg-transparent text-[#1e1916] hover:border-[#4a1410] hover:bg-[#4a1410] hover:text-[#f3efe6]"
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add to Box
                        </>
                      )}
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </motion.ul>
        </AnimatePresence>
      </div>
    </section>
  );
}
