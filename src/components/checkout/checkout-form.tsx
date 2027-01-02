"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Bike, Loader2, Minus, Phone, Plus, Store } from "lucide-react";
import type { OrderType, ShopSettings } from "@/lib/types";
import { SITE } from "@/lib/site";
import { cn, formatINR } from "@/lib/utils";
import { cartCount, cartTotal, useCart, useHydrated } from "@/store/cart";
import { MenuImage } from "@/components/site/menu-image";
import { GoogleButton } from "@/components/site/google-button";

gsap.registerPlugin(useGSAP);

export function CheckoutForm({
  settings,
  googleOn = false,
  customer = null,
  saved = null,
}: {
  settings: ShopSettings;
  googleOn?: boolean;
  customer?: { name: string; email: string } | null;
  saved?: { name: string; phone: string; address: string } | null;
}) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const { lines, setQty, clear } = useCart();
  const hydrated = useHydrated();
  const list = hydrated ? lines : [];
  const defaultType: OrderType = settings.pickupEnabled ? "pickup" : "delivery";
  const [type, setType] = useState<OrderType>(defaultType);
  const [name, setName] = useState(saved?.name || customer?.name || "");
  const [phone, setPhone] = useState(saved?.phone ?? "");
  const [address, setAddress] = useState(saved?.address ?? "");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-co]", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out", clearProps: "opacity,transform" });
      });
    },
    { scope: root, dependencies: [hydrated], revertOnUpdate: true }
  );

  const canOrder = settings.acceptingOrders && (settings.pickupEnabled || settings.deliveryEnabled);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Please enter a 10-digit mobile number");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone,
          orderType: type,
          address,
          notes,
          website,
          lines: list.map((l) => ({ itemId: l.itemId, option: l.option, qty: l.qty })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not place the order");
      clear();
      router.push(`/order/${data.publicCode}?new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place the order");
      setBusy(false);
      if (root.current) gsap.fromTo(root.current.querySelector("[data-error]"), { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1,0.3)" });
    }
  }

  if (hydrated && list.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-serif text-4xl font-bold text-[#241410]">Your cart is empty</h1>
        <p className="mt-3 text-[#5a4239]">Add a few things from the menu first.</p>
        <Link href="/menu" className="mt-6 inline-flex rounded-full bg-[#4a0e14] px-7 py-4 font-bold text-[#faf1e6]">
          Go to the menu
        </Link>
      </div>
    );
  }

  return (
    <div ref={root} className="mx-auto grid max-w-6xl gap-8 px-4 pt-28 pb-24 sm:px-8 lg:grid-cols-[1fr_400px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate={false}>
        <div data-co>
          <p className="text-xs font-bold tracking-[0.3em] text-[#c97719] uppercase">Checkout</p>
          <h1 className="mt-2 font-serif text-4xl font-bold text-[#241410] sm:text-5xl">Almost there</h1>
        </div>

        {!canOrder && (
          <div data-co className="rounded-2xl bg-[#f2a922] p-5 font-semibold text-[#26130e]">
            Online orders are paused right now. Please call{" "}
            <a href={SITE.phoneHref} className="underline">
              {SITE.phone}
            </a>{" "}
            to order.
          </div>
        )}
        {settings.orderNotice && (
          <div data-co className="rounded-2xl border border-[#f2a922]/50 bg-[#f2a922]/10 p-4 text-sm text-[#241410]">
            {settings.orderNotice}
          </div>
        )}

        <fieldset data-co className="rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(38,19,14,.06)]">
          <legend className="sr-only">Pickup or delivery</legend>
          <p className="mb-3 font-semibold text-[#241410]">How do you want it?</p>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { id: "pickup", label: "Pickup", sub: "Collect at the shop", icon: Store, on: settings.pickupEnabled },
                { id: "delivery", label: "Delivery", sub: "We bring it to you", icon: Bike, on: settings.deliveryEnabled },
              ] as const
            ).map((o) => (
              <label
                key={o.id}
                className={cn(
                  "relative flex cursor-pointer flex-col gap-1 rounded-2xl border-2 p-4 transition",
                  type === o.id ? "border-[#4a0e14] bg-[#4a0e14]/5" : "border-[#e5d2be]",
                  !o.on && "cursor-not-allowed opacity-40"
                )}
              >
                <input
                  type="radio"
                  name="type"
                  value={o.id}
                  checked={type === o.id}
                  disabled={!o.on}
                  onChange={() => setType(o.id)}
                  className="sr-only"
                />
                <o.icon className="h-6 w-6 text-[#4a0e14]" aria-hidden />
                <span className="font-bold text-[#241410]">{o.label}</span>
                <span className="text-xs text-[#5a4239]">{o.on ? o.sub : "Not available now"}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset data-co className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(38,19,14,.06)]">
          <legend className="sr-only">Your details</legend>
          <p className="font-semibold text-[#241410]">Your details</p>
          {customer ? (
            <p className="-mt-2 text-sm text-[#5a4239]">
              Signed in as <b className="text-[#241410]">{customer.email}</b>. This order will show in{" "}
              <Link href="/account" className="font-semibold text-[#4a0e14] underline">your account</Link>.
            </p>
          ) : (
            googleOn && (
              <div className="-mt-1 flex flex-col gap-2 rounded-2xl bg-[#faf1e6] p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#5a4239]">Sign in to fill your details next time and see your orders. It&apos;s optional.</p>
                <GoogleButton href="/api/auth/google?for=customer&next=/checkout" label="Continue with Google" className="min-h-11 shrink-0 text-sm" />
              </div>
            )
          )}
          <Field label="Name">
            <input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </Field>
          <Field label="Mobile number" hint="We call or WhatsApp this number to confirm">
            <input
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="10-digit mobile"
              maxLength={16}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input"
            />
          </Field>
          {type === "delivery" && (
            <Field label="Delivery address" hint="House, street, area and a landmark">
              <textarea required minLength={8} maxLength={400} rows={3} autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} className="input py-3" />
            </Field>
          )}
          <Field label="Anything we should know? (optional)">
            <textarea maxLength={400} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="input py-3" placeholder="Less spicy, extra mayonnaise, time to pick up…" />
          </Field>
          <label className="absolute -left-[9999px]" aria-hidden>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </fieldset>

        {error && (
          <p data-error role="alert" className="rounded-2xl bg-[#b3261e]/10 p-4 font-semibold text-[#b3261e]">
            {error}
          </p>
        )}

        <button
          data-co
          type="submit"
          disabled={busy || !canOrder || list.length === 0}
          className="flex min-h-15 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#6b121b] to-[#4a0e14] py-4 text-lg font-bold text-[#faf1e6] shadow-[0_14px_36px_rgba(74,14,20,.35)] disabled:opacity-50"
        >
          {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
          Place order · {formatINR(cartTotal(list))}
        </button>
        <p data-co className="text-center text-sm text-[#5a4239]">
          No online payment. Pay at the shop or on delivery. We&apos;ll call or WhatsApp you to confirm. Questions? Call{" "}
          <a href={SITE.phoneHref} className="font-semibold text-[#4a0e14]">
            <Phone className="inline h-3.5 w-3.5" aria-hidden /> {SITE.phone}
          </a>
        </p>
      </form>

      <aside data-co className="h-fit rounded-3xl bg-[#26130e] p-5 text-[#faf1e6] lg:sticky lg:top-24">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-bold">Your order</h2>
          <span className="text-sm text-[#faf1e6]/80">{cartCount(list)} {cartCount(list) === 1 ? "item" : "items"}</span>
        </div>
        <ul className="mt-4 flex max-h-[50vh] flex-col gap-3 overflow-y-auto pr-1" data-lenis-prevent>
          {list.map((l) => (
            <li key={l.key} className="flex items-center gap-3">
              <MenuImage src={l.image} alt={l.name} className="h-12 w-12 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{l.name}</p>
                <p className="text-xs text-[#faf1e6]/80">
                  {l.option ? `${l.option} · ` : ""}
                  {formatINR(l.unitPrice)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setQty(l.key, l.qty - 1)} aria-label={`One less ${l.name}`} className="grid h-7 w-7 place-items-center rounded-full bg-white/10">
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-5 text-center text-sm font-bold">{l.qty}</span>
                <button type="button" onClick={() => setQty(l.key, l.qty + 1)} aria-label={`One more ${l.name}`} className="grid h-7 w-7 place-items-center rounded-full bg-[#f2a922] text-[#26130e]">
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-baseline justify-between border-t border-white/10 pt-4">
          <span className="text-[#faf1e6]/70">Total</span>
          <span className="font-serif text-3xl font-bold text-[#f2a922]">{formatINR(cartTotal(list))}</span>
        </div>
        {type === "delivery" && <p className="mt-2 text-xs text-[#faf1e6]/80">Any delivery charge is confirmed on the call.</p>}
      </aside>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-[#241410]">{label}</span>
      {children}
      {hint && <span className="text-xs text-[#5a4239]">{hint}</span>}
    </label>
  );
}
