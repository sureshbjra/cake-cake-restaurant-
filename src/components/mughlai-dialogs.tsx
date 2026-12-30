"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CalendarDays,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { formatINR, withBasePath } from "@/lib/utils";
import { useMughlaiStore } from "@/store/use-mughlai-store";

const reserveSchema = z.object({
  seating: z.enum(["royal-hall", "courtyard", "private-diwan"]),
  fullName: z.string().trim().min(2, "Please enter your full name."),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s()-]{8,15}$/, "Enter a valid phone number (8–15 digits)."),
  preferredDate: z.string().trim().min(1, "Please select a dining date."),
  guests: z.string().trim().min(1, "Please enter guest count."),
});

type ReserveValues = z.infer<typeof reserveSchema>;

export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const cart = useMughlaiStore((s) => s.cart);
  const isCartOpen = useMughlaiStore((s) => s.isCartOpen);
  const setCartOpen = useMughlaiStore((s) => s.setCartOpen);
  const updateQty = useMughlaiStore((s) => s.updateQty);
  const clearCart = useMughlaiStore((s) => s.clearCart);
  const [orderedRef, setOrderedRef] = useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isCartOpen && !dialog.open) {
      setOrderedRef(null);
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartOpen]);

  const subtotal = cart.reduce(
    (sum, e) => sum + e.dish.price * e.quantity,
    0
  );

  const handleOrder = () => {
    const code = `CC-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderedRef(code);
    clearCart();
  };

  return (
    <dialog
      ref={ref}
      className="mughlai-drawer"
      aria-labelledby="mughlai-cart-title"
      onCancel={(e) => {
        e.preventDefault();
        setCartOpen(false);
      }}
      onClick={(e) => {
        if (e.target === ref.current) setCartOpen(false);
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#e5d2be] bg-[#4a0e14] px-6 py-5 text-[#faf1e6]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#f2a922]" aria-hidden="true" />
            <h2 id="mughlai-cart-title" className="font-serif text-xl font-semibold">
              Your Feast Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#faf1e6]/25 hover:bg-[#6b121b] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div role="status" aria-live="polite" className="empty:hidden">
            {orderedRef && (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#1f6231]/30 bg-[#e3f3e6] p-4 text-sm text-[#184c25]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <p>
                  <strong>Demo order received!</strong> Reference{" "}
                  <strong>{orderedRef}</strong>. Connect a payment/order API
                  before accepting live orders.
                </p>
              </div>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#4a0e14]/10 text-3xl">
                🍲
              </div>
              <p className="font-serif text-lg font-semibold text-[#241410]">
                Your table cart is empty
              </p>
              <p className="max-w-xs text-sm text-[#5a4239]">
                Pick biryanis, kebabs, or royal curries from our Signature
                Dishes to begin your order.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {cart.map(({ dish, quantity }) => (
                <li
                  key={dish.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#e5d2be] bg-[#fbf5ec] p-3.5"
                >
                  <img
                    src={withBasePath(dish.image)}
                    alt={`${dish.italicTitle} ${dish.boldTitle}`}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-base font-semibold text-[#241410]">
                      <span className="italic font-normal">
                        {dish.italicTitle}
                      </span>{" "}
                      {dish.boldTitle}
                    </p>
                    <p className="text-xs font-semibold text-[#6b121b]">
                      {formatINR(dish.price)} each
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, -1)}
                        aria-label={`Decrease ${dish.italicTitle} ${dish.boldTitle}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#4a0e14] text-[#faf1e6] hover:bg-[#6b121b] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, 1)}
                        aria-label={`Increase ${dish.italicTitle} ${dish.boldTitle}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#4a0e14] text-[#faf1e6] hover:bg-[#6b121b] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="shrink-0 font-serif text-base font-bold text-[#241410]">
                    {formatINR(dish.price * quantity)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#e5d2be] bg-[#fbf5ec] px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#5a4239]">
                Subtotal (excl. taxes)
              </span>
              <span className="font-serif text-2xl font-bold text-[#4a0e14]">
                {formatINR(subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleOrder}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#f2a922] px-6 text-sm font-bold text-[#26130e] shadow-sm transition-colors hover:bg-[#e88d2a] cursor-pointer"
            >
              Place Demo Order
            </button>
            <button
              type="button"
              onClick={clearCart}
              className="mt-2.5 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-[#5a4239] hover:bg-[#e5d2be]/50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear cart
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

export function ReserveModal() {
  const ref = useRef<HTMLDialogElement>(null);
  const isReserveOpen = useMughlaiStore((s) => s.isReserveOpen);
  const setReserveOpen = useMughlaiStore((s) => s.setReserveOpen);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReserveValues>({
    resolver: zodResolver(reserveSchema),
    mode: "onTouched",
    defaultValues: {
      seating: "royal-hall",
      fullName: "",
      phone: "",
      preferredDate: "",
      guests: "2",
    },
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isReserveOpen && !dialog.open) {
      setConfirmation(null);
      dialog.showModal();
    } else if (!isReserveOpen && dialog.open) {
      dialog.close();
    }
  }, [isReserveOpen]);

  const onSubmit = async (data: ReserveValues) => {
    await new Promise((r) => setTimeout(r, 350));
    setConfirmation(`TR-${Math.floor(1000 + Math.random() * 9000)} (${data.fullName}, ${data.guests} guests)`);
    reset();
  };

  const onInvalid = (formErrors: typeof errors) => {
    const order: (keyof ReserveValues)[] = [
      "fullName",
      "phone",
      "preferredDate",
      "guests",
    ];
    const first = order.find((k) => Boolean(formErrors[k]));
    if (first) setFocus(first);
  };

  return (
    <dialog
      ref={ref}
      className="mughlai-modal"
      aria-labelledby="reserve-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        setReserveOpen(false);
      }}
      onClick={(e) => {
        if (e.target === ref.current) setReserveOpen(false);
      }}
    >
      <div className="flex items-center justify-between border-b border-[#e5d2be] bg-[#4a0e14] px-6 py-4 text-[#faf1e6]">
        <div className="flex items-center gap-2.5">
          <CalendarDays className="h-5 w-5 text-[#f2a922]" aria-hidden="true" />
          <h2 id="reserve-modal-title" className="font-serif text-xl font-semibold">
            Reserve a Table
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setReserveOpen(false)}
          aria-label="Close reservation dialog"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#faf1e6]/25 hover:bg-[#6b121b] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        noValidate
        className="flex flex-col gap-5 p-6"
      >
        <div role="status" aria-live="polite" className="empty:hidden">
          {confirmation && (
            <div className="flex items-start gap-3 rounded-xl border border-[#1f6231]/30 bg-[#e3f3e6] p-3.5 text-sm text-[#184c25]">
              <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <p>
                <strong>Table requested!</strong> Ref:{" "}
                <strong>{confirmation}</strong>. Connect a booking API before
                launch.
              </p>
            </div>
          )}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold text-[#241410]">
            Seating preference <span aria-hidden="true" className="text-[#6b121b]">*</span>
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              { value: "royal-hall" as const, label: "Royal Hall" },
              { value: "courtyard" as const, label: "Courtyard" },
              { value: "private-diwan" as const, label: "Private Diwan" },
            ].map((s) => (
              <label
                key={s.value}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5d2be] bg-[#faf1e6] px-3 py-2.5 text-xs font-semibold has-[:checked]:border-[#4a0e14] has-[:checked]:bg-[#4a0e14]/8"
              >
                <input
                  type="radio"
                  value={s.value}
                  {...register("seating")}
                  className="h-4 w-4 accent-[#4a0e14]"
                />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="mr-name" className="text-sm font-semibold">
              Full Name <span aria-hidden="true" className="text-[#6b121b]">*</span>
            </label>
            <input
              id="mr-name"
              autoComplete="name"
              required
              aria-invalid={errors.fullName ? "true" : "false"}
              aria-describedby={errors.fullName ? "mr-name-err" : undefined}
              {...register("fullName")}
              className="min-h-11 rounded-xl border border-[#c8b29b] bg-white px-3.5 text-base"
            />
            {errors.fullName && (
              <p id="mr-name-err" className="text-xs text-[#b91c1c]">
                Error: {errors.fullName.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="mr-phone" className="text-sm font-semibold">
              Phone <span aria-hidden="true" className="text-[#6b121b]">*</span>
            </label>
            <input
              id="mr-phone"
              type="text"
              inputMode="tel"
              autoComplete="tel"
              required
              aria-invalid={errors.phone ? "true" : "false"}
              aria-describedby={errors.phone ? "mr-phone-err" : undefined}
              {...register("phone")}
              className="min-h-11 rounded-xl border border-[#c8b29b] bg-white px-3.5 text-base"
            />
            {errors.phone && (
              <p id="mr-phone-err" className="text-xs text-[#b91c1c]">
                Error: {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="mr-date" className="text-sm font-semibold">
              Preferred Date <span aria-hidden="true" className="text-[#6b121b]">*</span>
            </label>
            <input
              id="mr-date"
              type="date"
              required
              aria-invalid={errors.preferredDate ? "true" : "false"}
              aria-describedby={errors.preferredDate ? "mr-date-err" : undefined}
              {...register("preferredDate")}
              className="min-h-11 rounded-xl border border-[#c8b29b] bg-white px-3.5 text-base"
            />
            {errors.preferredDate && (
              <p id="mr-date-err" className="text-xs text-[#b91c1c]">
                Error: {errors.preferredDate.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="mr-guests" className="text-sm font-semibold">
              Guests <span aria-hidden="true" className="text-[#6b121b]">*</span>
            </label>
            <input
              id="mr-guests"
              type="text"
              inputMode="numeric"
              required
              aria-invalid={errors.guests ? "true" : "false"}
              aria-describedby={errors.guests ? "mr-guests-err" : undefined}
              {...register("guests")}
              className="min-h-11 rounded-xl border border-[#c8b29b] bg-white px-3.5 text-base"
            />
            {errors.guests && (
              <p id="mr-guests-err" className="text-xs text-[#b91c1c]">
                Error: {errors.guests.message}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-12 w-full rounded-full bg-[#f2a922] text-sm font-bold text-[#26130e] shadow-sm transition-colors hover:bg-[#e88d2a] disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Booking..." : "Confirm Table Request"}
        </button>
      </form>
    </dialog>
  );
}
