"use client";

import { useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { gsap } from "gsap";
import type { MenuItem } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";
import { lineKey, useCart, useHydrated } from "@/store/cart";
import { flyToCart } from "@/components/site/fly-to-cart";

/** Size picker (Quarter / Half / Full, Veg / Egg / Chicken…) plus an Add button. */
export function AddToCart({
  item,
  dark = false,
  className,
}: {
  item: Pick<MenuItem, "id" | "name" | "price" | "options" | "image" | "available">;
  dark?: boolean;
  className?: string;
}) {
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const [opt, setOpt] = useState(item.options[0]?.label ?? null);
  const key = lineKey(item.id, opt);
  const inCart = useCart((s) => s.lines.find((l) => l.key === key)?.qty ?? 0);
  const hydrated = useHydrated();
  const qty = hydrated ? inCart : 0;
  const btn = useRef<HTMLButtonElement>(null);
  const stepper = useRef<HTMLDivElement>(null);
  const price = item.options.find((o) => o.label === opt)?.price ?? item.price;

  if (!item.available) {
    return (
      <div className={cn("flex items-center justify-between gap-3", className)}>
        <span className={cn("font-semibold", dark ? "text-[#faf1e6]/50" : "text-[#5a4239]/60")}>{formatINR(item.price)}</span>
        <span className="rounded-full bg-[#5a4239]/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#5a4239] uppercase">
          Sold out today
        </span>
      </div>
    );
  }

  const onAdd = (from: HTMLElement | null) => {
    add({ itemId: item.id, name: item.name, option: opt, unitPrice: price, image: item.image });
    flyToCart(from, item.image);
    if (from) gsap.fromTo(from, { scale: 0.88 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {item.options.length > 0 && (
        <div role="radiogroup" aria-label={`Choose size for ${item.name}`} className="flex flex-wrap gap-1.5">
          {item.options.map((o) => {
            const on = o.label === opt;
            return (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setOpt(o.label)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                  on
                    ? "border-[#f2a922] bg-[#f2a922] text-[#26130e] shadow-[0_4px_14px_rgba(242,169,34,.35)]"
                    : dark
                      ? "border-[#faf1e6]/25 text-[#faf1e6]/85 hover:border-[#f2a922]"
                      : "border-[#e5d2be] bg-white/60 text-[#5a4239] hover:border-[#c97719]"
                )}
              >
                {o.label} · {formatINR(o.price)}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className={cn("font-serif text-xl font-bold", dark ? "text-[#f2a922]" : "text-[#4a0e14]")}>{formatINR(price)}</span>
        {qty > 0 ? (
          <div ref={stepper} className={cn("inline-flex min-h-10 items-center rounded-full", dark ? "bg-[#f2a922] text-[#26130e]" : "bg-[#4a0e14] text-[#faf1e6]")}>
            <button type="button" onClick={() => setQty(key, qty - 1)} aria-label={`One less ${item.name}`} className="grid h-10 w-10 place-items-center rounded-full">
              <Minus className="h-4 w-4" aria-hidden />
            </button>
            <span className="min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button type="button" onClick={() => onAdd(stepper.current)} aria-label={`One more ${item.name}`} className="grid h-10 w-10 place-items-center rounded-full">
              <Plus className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : (
          <button
            ref={btn}
            type="button"
            onClick={() => onAdd(btn.current)}
            aria-label={`Add ${item.name}${opt ? ` (${opt})` : ""} to cart`}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition-colors",
              dark ? "bg-[#f2a922] text-[#26130e] hover:bg-[#ffbf45]" : "bg-[#4a0e14] text-[#faf1e6] hover:bg-[#6b121b]"
            )}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add
          </button>
        )}
      </div>
    </div>
  );
}
