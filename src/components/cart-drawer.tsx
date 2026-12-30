"use client";

import { useEffect, useRef } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import { useBakeryStore } from "@/store/use-bakery-store";

export function CartDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cart = useBakeryStore((s) => s.cart);
  const isCartOpen = useBakeryStore((s) => s.isCartOpen);
  const setCartOpen = useBakeryStore((s) => s.setCartOpen);
  const updateQuantity = useBakeryStore((s) => s.updateQuantity);
  const clearCart = useBakeryStore((s) => s.clearCart);
  const setSelectedCakeForForm = useBakeryStore(
    (s) => s.setSelectedCakeForForm
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isCartOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartOpen]);

  const subtotal = cart.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  const handleCheckout = () => {
    const summary = cart
      .map((c) => `${c.item.name} × ${c.quantity}`)
      .join(", ");
    setSelectedCakeForForm(summary);
    setCartOpen(false);
    document.getElementById("reserve")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <dialog
      ref={dialogRef}
      className="cart-dialog"
      aria-labelledby="order-box-title"
      onCancel={(e) => {
        e.preventDefault();
        setCartOpen(false);
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          setCartOpen(false);
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2
              id="order-box-title"
              className="font-serif text-xl font-semibold"
            >
              Your Order Box
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
            aria-label="Close order box"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-3xl">
                🍰
              </div>
              <p className="font-serif text-lg font-semibold">
                Your box is empty
              </p>
              <p className="max-w-xs text-sm text-muted-foreground">
                Add signature cakes, flaky pastries, or all-day dining plates
                from the menu to build your preorder list.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {cart.map(({ item, quantity }) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-base font-semibold text-foreground">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-primary">
                      {formatINR(item.price)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background hover:bg-muted cursor-pointer"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background hover:bg-muted cursor-pointer"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-foreground">
                    {formatINR(item.price * quantity)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-border bg-card px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Estimated subtotal
              </span>
              <span className="font-serif text-2xl font-bold text-foreground">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              <Button size="lg" onClick={handleCheckout} className="w-full">
                Continue to Order Request
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCart}
                className="w-full text-muted-foreground"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear order box
              </Button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
