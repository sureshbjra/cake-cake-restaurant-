"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { cartCount, cartTotal, useCart, useHydrated } from "@/store/cart";
import { formatINR } from "@/lib/utils";
import { MenuImage } from "@/components/site/menu-image";

export function CartSheet() {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const hydrated = useHydrated();
  const list = hydrated ? lines : [];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Your cart">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-[#26130e]/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[2rem] bg-[#faf1e6] shadow-2xl sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[420px] sm:rounded-none sm:rounded-l-[2rem]"
            initial={{ y: "100%", x: 0 }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-[#e5d2be] sm:hidden" aria-hidden />
            <header className="flex items-center justify-between px-6 pt-4 pb-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#241410]">Your order</h2>
                <p className="text-sm text-[#5a4239]">
                  {cartCount(list)} item{cartCount(list) === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#4a0e14] shadow"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4" data-lenis-prevent>
              {list.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-16 text-center">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-[#f2a922]/15 text-[#c97719]">
                    <ShoppingBag className="h-9 w-9" />
                  </span>
                  <p className="font-serif text-xl text-[#241410]">Your cart is empty</p>
                  <Link
                    href="/menu"
                    onClick={() => setOpen(false)}
                    className="rounded-full bg-[#4a0e14] px-6 py-3 text-sm font-bold text-[#faf1e6]"
                  >
                    Browse the menu
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {list.map((l) => (
                      <motion.li
                        key={l.key}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
                        className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-[0_6px_20px_rgba(38,19,14,.06)]"
                      >
                        <MenuImage src={l.image} alt={l.name} className="h-16 w-16 shrink-0 rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[#241410]">{l.name}</p>
                          <p className="text-xs text-[#5a4239]">
                            {l.option ? `${l.option} · ` : ""}
                            {formatINR(l.unitPrice)}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`One less ${l.name}`}
                              onClick={() => setQty(l.key, l.qty - 1)}
                              className="grid h-8 w-8 place-items-center rounded-full border border-[#e5d2be] text-[#4a0e14]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold" aria-live="polite">
                              {l.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`One more ${l.name}`}
                              onClick={() => setQty(l.key, l.qty + 1)}
                              className="grid h-8 w-8 place-items-center rounded-full bg-[#4a0e14] text-[#faf1e6]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="font-bold text-[#4a0e14]">{formatINR(l.unitPrice * l.qty)}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${l.name}`}
                            onClick={() => remove(l.key)}
                            className="text-[#5a4239]/60 hover:text-[#b3261e]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {list.length > 0 && (
              <footer className="border-t border-[#e5d2be] bg-[#fbf5ec] px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#5a4239]">Total</span>
                  <span className="font-serif text-3xl font-bold text-[#241410]">{formatINR(cartTotal(list))}</span>
                </div>
                <p className="mt-1 text-xs text-[#5a4239]">Pay at the shop or on delivery. No online payment needed.</p>
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="mt-4 flex min-h-13 items-center justify-center rounded-full bg-gradient-to-r from-[#6b121b] to-[#4a0e14] py-4 text-base font-bold text-[#faf1e6] shadow-[0_12px_30px_rgba(74,14,20,.35)]"
                >
                  Continue to checkout
                </Link>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
