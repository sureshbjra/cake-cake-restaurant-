"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import { useEffect } from "react";
import { CAKE_FLAVORS } from "@/data/bakery-data";
import { useBakeryStore } from "@/store/use-bakery-store";

const CakeScene = dynamic(() => import("@/components/cake-scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center text-[#f3efe6]/70">
      <div className="h-24 w-24 rounded-full border border-[#d49b54]/40 bg-[#4a1410]/40" />
      <p className="text-[11px] font-semibold tracking-[0.24em] uppercase">
        Loading 3D Showcase
      </p>
    </div>
  ),
});

const TIER_INFO = {
  base: {
    title: "Bottom Tier · 12″ Sponge",
    detail: "Double-layer moist sponge soaked in house syrup with mascarpone.",
  },
  middle: {
    title: "Middle Tier · 8″ Cream",
    detail: "Silky buttercream wrapped with gold pearls and glossy ganache drip.",
  },
  top: {
    title: "Top Tier · 5″ Crown",
    detail: "Hand-picked berries, macarons, and lit celebration candles.",
  },
} as const;

export function CakeCanvasWrapper() {
  const activeFlavorId = useBakeryStore((s) => s.activeFlavor);
  const setActiveFlavor = useBakeryStore((s) => s.setActiveFlavor);
  const isRotationPaused = useBakeryStore((s) => s.isRotationPaused);
  const toggleRotationPaused = useBakeryStore((s) => s.toggleRotationPaused);
  const selectedTier = useBakeryStore((s) => s.selectedTier);
  const setSelectedTier = useBakeryStore((s) => s.setSelectedTier);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced && !isRotationPaused) {
      toggleRotationPaused();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tierMeta = selectedTier ? TIER_INFO[selectedTier] : null;

  return (
    <div className="relative flex h-[400px] w-full flex-col sm:h-[490px] lg:h-[560px]">
      {/* Subtle radial warm spotlight directly on the burgundy hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(212,155,84,0.22)_0%,rgba(184,41,30,0.08)_42%,transparent_72%)] blur-2xl"
      />

      {/* Minimal rotation pause/play control (WCAG 2.2.2) */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-2">
        <span className="hidden text-[10px] font-medium tracking-[0.2em] uppercase text-[#f3efe6]/55 sm:inline">
          Drag 360° · Click tier
        </span>
        <button
          type="button"
          onClick={toggleRotationPaused}
          aria-label={isRotationPaused ? "Play rotation" : "Pause rotation"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f3efe6]/25 bg-[#290806]/50 text-[#f3efe6] backdrop-blur transition-colors hover:border-[#d49b54] hover:text-[#d49b54] cursor-pointer"
        >
          {isRotationPaused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Transparent floating 3D Cake Canvas */}
      <div className="relative z-0 flex-1">
        <CakeScene />
      </div>

      {/* Click-to-inspect dark editorial card */}
      <AnimatePresence>
        {tierMeta && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-14 left-4 right-4 z-10 flex items-start justify-between gap-3 rounded-xl border border-[#d49b54]/40 bg-[#290806]/90 p-4 text-[#f3efe6] shadow-2xl backdrop-blur sm:left-1/2 sm:right-auto sm:w-80 sm:-translate-x-1/2"
          >
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#d49b54]">
                {tierMeta.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#f3efe6]/80">
                {tierMeta.detail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTier(null)}
              className="rounded-full p-1 text-[#f3efe6]/70 hover:text-white cursor-pointer"
              aria-label="Close tier detail"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ROSSO-style horizontal slide indicator dots */}
      <div
        role="group"
        aria-label="Cake flavour slides"
        className="relative z-10 flex items-center justify-center gap-2.5 pt-2"
      >
        {CAKE_FLAVORS.map((flavor) => {
          const active = flavor.id === activeFlavorId;
          return (
            <button
              key={flavor.id}
              type="button"
              onClick={() => setActiveFlavor(flavor.id)}
              aria-label={`Show ${flavor.name}`}
              aria-pressed={active}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                active
                  ? "w-8 bg-[#f3efe6]"
                  : "w-2 bg-[#f3efe6]/35 hover:bg-[#f3efe6]/65"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
