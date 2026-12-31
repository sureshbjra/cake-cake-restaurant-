"use client";

import { Component, useCallback, useEffect, useState, type ReactNode, type RefObject } from "react";
import dynamic from "next/dynamic";
import { withBasePath } from "@/lib/utils";

// three.js is only downloaded in the browser, after the page is interactive.
const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

type Status = "waiting" | "loading" | "ready" | "reduced-motion" | "save-data" | "no-webgl" | "error";

function check3D(): Status {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced-motion";
  // Respect data-saver on slow connections.
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "save-data";
  try {
    const c = document.createElement("canvas");
    return c.getContext("webgl2") || c.getContext("webgl") ? "loading" : "no-webgl";
  } catch {
    return "no-webgl";
  }
}

/** If the 3D scene ever fails, quietly keep the photograph instead. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Hero platter. The photograph is always in the HTML (fast first paint,
 * works without JavaScript); a 3D tray takes over once WebGL is ready.
 */
export function HeroVisual({ progressRef }: { progressRef: RefObject<number> }) {
  const [status, setStatus] = useState<Status>("waiting");
  const [debug, setDebug] = useState(false);
  const [compact, setCompact] = useState(false);
  const [touch, setTouch] = useState(false);
  const [hintGone, setHintGone] = useState(false);
  const onInteract = useCallback(() => setHintGone(true), []);
  const onReady = useCallback(() => setStatus("ready"), []);
  const onError = useCallback(() => setStatus("error"), []);
  const enabled = status === "loading" || status === "ready";
  const ready = status === "ready";

  useEffect(() => {
    // Wait for the browser to be idle so 3D never delays the first paint.
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    };
    const start = () => {
      setDebug(new URLSearchParams(window.location.search).has("debug3d"));
      setCompact(window.matchMedia("(max-width: 767px), (pointer: coarse)").matches);
      setTouch(window.matchMedia("(pointer: coarse)").matches);
      setStatus(check3D());
    };
    if (w.requestIdleCallback) {
      w.requestIdleCallback(start, { timeout: 1500 });
    } else {
      const t = setTimeout(start, 600);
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
          ready ? "opacity-0" : "opacity-100"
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
          className={`absolute inset-0 transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <SceneBoundary onError={onError}>
            <HeroScene progressRef={progressRef} onReady={onReady} compact={compact} onInteract={onInteract} />
          </SceneBoundary>
        </div>
      )}
      {ready && touch && (
        <p
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 rounded-full border border-[#f2a922]/30 bg-[#1d0e0a]/60 px-3 py-1 text-[11px] font-medium tracking-wide text-[#f2a922] backdrop-blur-sm transition-opacity duration-700 ${
            hintGone ? "opacity-0" : "animate-pulse opacity-100"
          }`}
        >
          Swipe to spin the platter
        </p>
      )}
      {debug && (
        <p className="absolute bottom-0 left-0 rounded bg-black/70 px-2 py-1 text-xs text-white">3D status: {status}</p>
      )}
    </div>
  );
}
