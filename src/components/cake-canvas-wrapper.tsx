"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Layers, Pause, Play, Rotate3d, X } from "lucide-react";
import { useEffect } from "react";
import { CAKE_FLAVORS } from "@/data/bakery-data";
import { useBakeryStore } from "@/store/use-bakery-store";

const CakeScene = dynamic(() => import("@/components/cake-scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-3xl">
        🎂
      </div>
      <p className="text-sm font-medium text-muted-foreground">
        Preparing interactive 3D cake...
      </p>
    </div>
  ),
});

const TIER_INFO = {
  base: {
    title: "Bottom Tier · 12″ Sponge",
    detail: "Double-layer moist sponge soaked in signature syrup with whipped mascarpone.",
  },
  middle: {
    title: "Middle Tier · 8″ Cream",
    detail: "Silky buttercream finish wrapped with gold sugar pearls and glossy drip.",
  },
  top: {
    title: "Top Tier · 5″ Crown",
    detail: "Crowned with hand-picked berries, macarons, and celebration candles.",
  },
} as const;

export function CakeCanvasWrapper() {
  const activeFlavorId = useBakeryStore((s) => s.activeFlavor);
  const isRotationPaused = useBakeryStore((s) => s.isRotationPaused);
  const toggleRotationPaused = useBakeryStore((s) => s.toggleRotationPaused);
  const isExploded = useBakeryStore((s) => s.isExploded);
  const toggleExploded = useBakeryStore((s) => s.toggleExploded);
  const candlesLit = useBakeryStore((s) => s.candlesLit);
  const toggleCandlesLit = useBakeryStore((s) => s.toggleCandlesLit);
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

  const flavor =
    CAKE_FLAVORS.find((f) => f.id === activeFlavorId) ?? CAKE_FLAVORS[0];
  const tierMeta = selectedTier ? TIER_INFO[selectedTier] : null;

  return (
    <div className="relative flex h-[430px] w-full flex-col overflow-hidden rounded-[2rem] border border-border bg-gradient-to-b from-[#fff3e7] via-[#fde9d8] to-[#f8dec8] shadow-[0_28px_70px_rgba(36,22,16,0.13)] sm:h-[490px] lg:h-[550px]">
      {/* Top interactive toolbar */}
      <div className="pointer-events-none absolute inset-x-0 top-3.5 z-10 flex flex-wrap items-center justify-between gap-2 px-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/88 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
          <Rotate3d className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Drag 360° · Click any tier
        </span>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleExploded}
            aria-pressed={isExploded}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur transition-colors cursor-pointer ${
              isExploded
                ? "bg-primary text-primary-foreground"
                : "bg-white/90 text-foreground hover:bg-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {isExploded ? "Stack Layers" : "Explode Layers"}
          </button>

          <button
            type="button"
            onClick={toggleCandlesLit}
            aria-pressed={candlesLit}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur transition-colors cursor-pointer ${
              candlesLit
                ? "bg-[#f8ead2] text-[#7a4b12] hover:bg-[#f3debd]"
                : "bg-white/90 text-foreground hover:bg-white"
            }`}
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {candlesLit ? "Blow Out" : "Light Candles"}
          </button>

          <button
            type="button"
            onClick={toggleRotationPaused}
            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur transition-colors hover:bg-white cursor-pointer"
            aria-label={isRotationPaused ? "Play rotation" : "Pause rotation"}
          >
            {isRotationPaused ? (
              <Play className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="flex-1">
        <CakeScene />
      </div>

      {/* Click-to-inspect tier popup card */}
      <AnimatePresence>
        {tierMeta && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-20 left-4 right-4 z-10 flex items-start justify-between gap-3 rounded-2xl border border-primary/25 bg-white/95 p-4 shadow-lg backdrop-blur sm:left-5 sm:right-auto sm:max-w-xs"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {tierMeta.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {tierMeta.detail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTier(null)}
              className="rounded-full p-1 text-muted-foreground hover:bg-muted cursor-pointer"
              aria-label="Close tier detail"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom flavor summary bar */}
      <div className="flex items-center justify-between border-t border-border/70 bg-white/82 px-5 py-3.5 backdrop-blur">
        <AnimatePresence mode="wait">
          <motion.div
            key={flavor.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="min-w-0"
          >
            <p className="font-serif text-base font-semibold text-foreground">
              {flavor.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {flavor.description}
            </p>
          </motion.div>
        </AnimatePresence>
        <span className="shrink-0 pl-3 text-sm font-bold text-primary">
          ₹{flavor.pricePerKg}/kg
        </span>
      </div>
    </div>
  );
}
