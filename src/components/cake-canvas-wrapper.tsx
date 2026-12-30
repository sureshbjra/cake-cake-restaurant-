"use client";

import dynamic from "next/dynamic";
import { Pause, Play, Rotate3d } from "lucide-react";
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

export function CakeCanvasWrapper() {
  const activeFlavorId = useBakeryStore((s) => s.activeFlavor);
  const isRotationPaused = useBakeryStore((s) => s.isRotationPaused);
  const toggleRotationPaused = useBakeryStore((s) => s.toggleRotationPaused);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced && !isRotationPaused) {
      toggleRotationPaused();
    }
    // Only honor reduced motion on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flavor =
    CAKE_FLAVORS.find((f) => f.id === activeFlavorId) ?? CAKE_FLAVORS[0];

  return (
    <div className="relative flex h-[380px] w-full flex-col overflow-hidden rounded-[2rem] border border-border bg-gradient-to-b from-[#fff3e7] via-[#fde9d8] to-[#f8dec8] shadow-[0_24px_60px_rgba(36,22,16,0.1)] sm:h-[460px] lg:h-[520px]">
      <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex items-center justify-between px-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
          <Rotate3d className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Drag to rotate 360°
        </span>
        <button
          type="button"
          onClick={toggleRotationPaused}
          className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur transition-colors hover:bg-white cursor-pointer"
        >
          {isRotationPaused ? (
            <>
              <Play className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Play rotation
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Pause rotation
            </>
          )}
        </button>
      </div>

      <div className="flex-1">
        <CakeScene />
      </div>

      <div className="flex items-center justify-between border-t border-border/70 bg-white/80 px-5 py-3.5 backdrop-blur">
        <div>
          <p className="font-serif text-base font-semibold text-foreground">
            {flavor.name}
          </p>
          <p className="text-xs text-muted-foreground">{flavor.description}</p>
        </div>
        <span className="shrink-0 pl-3 text-sm font-bold text-primary">
          ₹{flavor.pricePerKg}/kg
        </span>
      </div>
    </div>
  );
}
