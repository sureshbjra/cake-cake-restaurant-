"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ROSSO_CATEGORIES,
  ROSSO_MENU_ITEMS,
  type RossoMenuCategory,
} from "@/data/rosso-data";
import { formatINR } from "@/lib/utils";

export function MenuSection({
  searchQuery,
  onClearSearch,
}: {
  searchQuery: string;
  onClearSearch: () => void;
}) {
  const [activeCategory, setActiveCategory] =
    useState<RossoMenuCategory>("pasta");

  const trimmed = searchQuery.trim().toLowerCase();
  const visibleItems = trimmed
    ? ROSSO_MENU_ITEMS.filter(
        (item) =>
          item.name.toLowerCase().includes(trimmed) ||
          item.description.toLowerCase().includes(trimmed) ||
          item.category.toLowerCase().includes(trimmed)
      )
    : ROSSO_MENU_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="menu"
      className="relative scroll-mt-20 border-t border-[#1e1916]/12 bg-[#ede6d8] text-[#1e1916]"
    >
      {/* Rotated vertical section rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-5 hidden flex-col items-center gap-4 text-[#1e1916]/40 xl:flex"
      >
        <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
          SECTION 03
        </span>
        <span className="h-10 w-px bg-[#1e1916]/25" />
        <span className="font-serif text-sm font-semibold">03</span>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 lg:px-14">
        <div className="reveal-item flex flex-col items-start justify-between gap-6 border-b border-[#1e1916]/18 pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#4a1410]">
              THE MENU
            </p>
            <h2 className="mt-3 font-serif text-4xl font-bold leading-[1.03] tracking-tight sm:text-5xl">
              Crafted for slow evenings.
            </h2>
          </div>

          {trimmed ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#5f5148]">
                Showing results for “{searchQuery}” ({visibleItems.length})
              </span>
              <button
                type="button"
                onClick={onClearSearch}
                className="rounded-full border border-[#4a1410]/30 px-3.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#4a1410] hover:bg-[#4a1410] hover:text-[#f3efe6] cursor-pointer"
              >
                Clear
              </button>
            </div>
          ) : (
            <div
              role="tablist"
              aria-label="Menu categories"
              className="flex flex-wrap gap-6"
            >
              {ROSSO_CATEGORIES.map((category) => {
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
                        layoutId="rossoMenuUnderline"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#4a1410]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.ul
            key={trimmed ? `search-${trimmed}` : activeCategory}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="mt-6 grid gap-x-14 md:grid-cols-2"
          >
            {visibleItems.length === 0 ? (
              <li className="col-span-full py-16 text-center text-sm text-[#5f5148]">
                No dishes matched your search. Try “pasta”, “burrata”, or
                “tiramisu”.
              </li>
            ) : (
              visibleItems.map((item) => (
                <motion.li
                  key={item.id}
                  whileHover={{ x: 6 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="group border-b border-[#1e1916]/15 py-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif text-2xl font-semibold text-[#1e1916] transition-colors group-hover:text-[#4a1410]">
                          {item.name}
                        </h3>
                        {item.isSignature && (
                          <span className="rounded-full bg-[#4a1410] px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.18em] uppercase text-[#f3efe6]">
                            Signature
                          </span>
                        )}
                      </div>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5f5148]">
                        {item.description}
                      </p>
                      {item.pairing && (
                        <p className="mt-2 text-[11px] font-medium italic text-[#4a1410]/85">
                          {item.pairing}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 font-serif text-2xl font-semibold text-[#4a1410]">
                      {formatINR(item.price)}
                    </p>
                  </div>
                </motion.li>
              ))
            )}
          </motion.ul>
        </AnimatePresence>
      </div>
    </section>
  );
}
