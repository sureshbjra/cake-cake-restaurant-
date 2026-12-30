"use client";

import { create } from "zustand";
import type { CakeFlavorId, MenuItem } from "@/data/bakery-data";

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface BakeryStore {
  activeFlavor: CakeFlavorId;
  setActiveFlavor: (flavor: CakeFlavorId) => void;
  isRotationPaused: boolean;
  toggleRotationPaused: () => void;
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: MenuItem) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  selectedCakeForForm: string;
  setSelectedCakeForForm: (name: string) => void;
}

export const useBakeryStore = create<BakeryStore>((set) => ({
  activeFlavor: "rose-velvet",
  setActiveFlavor: (activeFlavor) => set({ activeFlavor }),
  isRotationPaused: false,
  toggleRotationPaused: () =>
    set((state) => ({ isRotationPaused: !state.isRotationPaused })),
  cart: [],
  isCartOpen: false,
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find((c) => c.item.id === item.id);
      if (existing) {
        return {
          cart: state.cart.map((c) =>
            c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
          ),
        };
      }
      return { cart: [...state.cart, { item, quantity: 1 }] };
    }),
  updateQuantity: (id, delta) =>
    set((state) => ({
      cart: state.cart
        .map((c) =>
          c.item.id === id ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0),
    })),
  clearCart: () => set({ cart: [] }),
  selectedCakeForForm: "",
  setSelectedCakeForForm: (selectedCakeForForm) => set({ selectedCakeForForm }),
}));
