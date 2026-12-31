"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import dynamic from "next/dynamic";
import { withBasePath } from "@/lib/utils";

// three.js is only downloaded in the browser, after the page is interactive.
const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

function canUse3D() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  // Respect data-saver on slow connections.
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Hero platter. The photograph is always in the HTML (fast first paint,
 * works without JavaScript); a 3D tray takes over once WebGL is ready.
 */
export function HeroVisual({ progressRef }: { progressRef: RefObject<number> }) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!canUse3D()) return;
    // Wait for the browser to be idle so 3D never delays the first paint.
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    };
    if (w.requestIdleCallback) {
      w.requestIdleCallback(() => setEnabled(true), { timeout: 1500 });
    } else {
      const t = setTimeout(() => setEnabled(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[620px]">
      {/* Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,#f2a92255_0%,#e88d2a22_40%,transparent_70%)] blur-2xl"
      />
      <div
        data-hero-photo
        className={`absolute inset-[11%] rounded-full border-[5px] border-[#d49b54]/45 bg-[#4a0e14] p-2 shadow-[0_32px_90px_rgba(0,0,0,0.6)] transition-[opacity,transform] duration-700 ${
          ready ? "scale-90 opacity-0" : "opacity-100"
        }`}
      >
        <img
          src={withBasePath("/images/mughlai-hero.webp")}
          alt="Overhead royal Mughlai platter with a copper biryani handi, saffron curry, seekh kebabs and pistachio kheer"
          width={1024}
          height={1024}
          fetchPriority="high"
          className="aspect-square w-full rounded-full object-cover"
        />
      </div>
      {enabled && (
        <div
          className={`absolute -inset-[6%] transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <HeroScene progressRef={progressRef} onReady={onReady} />
        </div>
      )}
    </div>
  );
}
