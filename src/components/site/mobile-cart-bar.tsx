"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { cartCount, cartTotal, useCart, useHydrated } from "@/store/cart";
import { formatINR } from "@/lib/utils";

/** Sticky "View cart" bar on phones once something is in the cart. */
export function MobileCartBar() {
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(lines) : 0;
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 120 }}
          animate={{ y: 0 }}
          exit={{ y: 120 }}
          transition={{ type: "spring", damping: 24, stiffness: 260 }}
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 sm:hidden"
        >
          <button
            type="button"
            data-cart-target
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#6b121b] to-[#4a0e14] px-5 py-3.5 text-[#faf1e6] shadow-[0_16px_40px_rgba(74,14,20,.45)]"
          >
            <span className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f2a922] text-[#26130e]">
                <ShoppingBag className="h-4.5 w-4.5" />
              </span>
              <span className="text-left">
                <span className="block text-xs text-[#faf1e6]/70">
                  {count} item{count === 1 ? "" : "s"}
                </span>
                <span className="block font-bold">{formatINR(cartTotal(lines))}</span>
              </span>
            </span>
            <span className="font-bold">View cart →</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
