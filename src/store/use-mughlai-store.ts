"use client";

import { create } from "zustand";
import type { MughlaiDish } from "@/data/mughlai-data";

export interface CartEntry {
  dish: MughlaiDish;
  quantity: number;
}

interface MughlaiStore {
  cart: CartEntry[];
  isCartOpen: boolean;
  isReserveOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setReserveOpen: (open: boolean) => void;
  addToCart: (dish: MughlaiDish, qty?: number) => void;
  updateQty: (id: string, delta: number) => void;
  clearCart: () => void;
}

export const useMughlaiStore = create<MughlaiStore>((set) => ({
  cart: [],
  isCartOpen: false,
  isReserveOpen: false,
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
  setReserveOpen: (isReserveOpen) => set({ isReserveOpen }),
  addToCart: (dish, qty = 1) =>
    set((state) => {
      const existing = state.cart.find((e) => e.dish.id === dish.id);
      if (existing) {
        return {
          cart: state.cart.map((e) =>
            e.dish.id === dish.id ? { ...e, quantity: e.quantity + qty } : e
          ),
        };
      }
      return { cart: [...state.cart, { dish, quantity: qty }] };
    }),
  updateQty: (id, delta) =>
    set((state) => ({
      cart: state.cart
        .map((e) =>
          e.dish.id === id ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0),
    })),
  clearCart: () => set({ cart: [] }),
}));
