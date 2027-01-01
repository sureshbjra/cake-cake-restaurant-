"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Star, X } from "lucide-react";
import type { Diet, MenuItem } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { useCart, useHydrated, cartCount } from "@/store/cart";
import { MenuImage } from "@/components/site/menu-image";
import { DietMark } from "@/components/site/diet-mark";
import { AddToCart } from "@/components/site/add-to-cart";

const DIET_LABEL: Record<Diet, string> = { veg: "Veg", egg: "Egg", nonveg: "Non-veg", mixed: "Veg and non-veg options" };

/**
 * Product details: a bottom sheet on phones, a centred card on wider screens.
 * Shows the photo, the menu's own description, every size with its price,
 * and the same Add to cart control as the menu card.
 */
export function ProductDetails({
  item,
  sectionName,
  related,
  onClose,
  onOpen,
}: {
  item: MenuItem | null;
  sectionName: string;
  related: MenuItem[];
  onClose: () => void;
  onOpen: (item: MenuItem) => void;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const setCartOpen = useCart((s) => s.setOpen);
  const lines = useCart((s) => s.lines);
  const hydrated = useHydrated();
  const inCart = hydrated ? cartCount(lines) : 0;

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__lenis?.stop();
    const t = window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 50);
    body.current?.scrollTo({ top: 0 });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      window.__lenis?.start();
      window.clearTimeout(t);
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={item.name}>
          <motion.button
            type="button"
            aria-label="Close details"
            tabIndex={-1}
            className="absolute inset-0 bg-[#26130e]/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key={item.id}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-[#faf1e6] shadow-2xl sm:max-h-[88vh] sm:max-w-3xl sm:rounded-[2rem]"
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-[#4a0e14] shadow-lg"
              aria-label="Close details"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            <div ref={body} className="overflow-y-auto overscroll-contain" data-lenis-prevent>
              <div className="sm:grid sm:grid-cols-[1.05fr_1fr]">
                <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-auto sm:h-full sm:min-h-[420px]">
                  <motion.div className="h-full w-full" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                    <MenuImage src={item.image} alt={item.name} eager className="h-full w-full" imgClassName={item.available ? undefined : "grayscale"} />
                  </motion.div>
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent sm:hidden" />
                  {item.featured && (
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1 rounded-full bg-[#f2a922] px-3 py-1 text-xs font-bold tracking-wide text-[#26130e] uppercase">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden /> Favourite
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-4 p-5 pb-6 sm:p-7">
                  <p className="text-xs font-bold tracking-[0.25em] text-[#c97719] uppercase">{sectionName}</p>
                  <h2 className="-mt-2 font-serif text-3xl leading-tight font-bold text-[#241410] sm:text-4xl">{item.name}</h2>
                  <p className="-mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[#5a4239]">
                    <DietMark diet={item.diet} /> {DIET_LABEL[item.diet]}
                  </p>
                  {item.description && <p className="text-base leading-relaxed text-[#3d2a24]">{item.description}</p>}
                  {item.note && <p className="rounded-2xl bg-[#f2a922]/15 px-4 py-3 text-sm text-[#5a3a10]">{item.note}</p>}

                  <div className="rounded-2xl border border-[#e5d2be] bg-white p-4">
                    {item.options.length > 0 && item.available && <p className="mb-2 text-sm font-semibold text-[#5a4239]">Pick a size, then tap Add</p>}
                    <AddToCart key={item.id} item={item} />
                  </div>

                  {inCart > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        setCartOpen(true);
                      }}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#f2a922] px-6 font-bold text-[#26130e] shadow-[0_10px_28px_rgba(242,169,34,.35)]"
                    >
                      <ShoppingBag className="h-5 w-5" aria-hidden /> View cart ({inCart})
                    </button>
                  )}
                </div>
              </div>

              {related.length > 0 && (
                <div className="border-t border-[#e5d2be] px-5 pt-5 pb-7 sm:px-7">
                  <p className="mb-3 font-serif text-xl font-bold text-[#241410]">More from {sectionName}</p>
                  <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
                    {related.map((r) => (
                      <li key={r.id} className="w-40 shrink-0 sm:w-auto">
                        <button
                          type="button"
                          onClick={() => onOpen(r)}
                          className="w-full overflow-hidden rounded-2xl border border-[#e5d2be] bg-white text-left transition-shadow hover:shadow-lg"
                        >
                          <MenuImage src={r.image} alt={r.name} className="aspect-[4/3] w-full" />
                          <span className="block px-3 pt-2 text-sm leading-snug font-semibold text-[#241410]">{r.name}</span>
                          <span className="block px-3 pb-3 text-sm font-bold text-[#4a0e14]">
                            {r.options.length ? "from " : ""}
                            {formatINR(r.options.length ? Math.min(...r.options.map((o) => o.price)) : r.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
