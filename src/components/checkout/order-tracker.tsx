"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Check, ChefHat, ClipboardCheck, MessageCircle, PackageCheck, Phone, Bike, PartyPopper, XCircle } from "lucide-react";
import type { OrderStatus, OrderType } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { SITE, whatsappLink } from "@/lib/site";
import { cn, formatINR } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

export interface PublicOrder {
  orderNo: number;
  status: OrderStatus;
  orderType: OrderType;
  subtotal: number;
  createdAt: string;
  items: { name: string; option: string | null; qty: number; lineTotal: number }[];
}

function steps(type: OrderType): { id: OrderStatus; label: string; icon: typeof Check }[] {
  return [
    { id: "new", label: "Received", icon: ClipboardCheck },
    { id: "confirmed", label: "Confirmed", icon: Check },
    { id: "preparing", label: "Preparing", icon: ChefHat },
    type === "delivery"
      ? { id: "out_for_delivery", label: "On the way", icon: Bike }
      : { id: "ready", label: "Ready to collect", icon: PackageCheck },
    { id: "completed", label: "Done", icon: PartyPopper },
  ];
}

function stepIndex(status: OrderStatus, type: OrderType) {
  const order: OrderStatus[] = ["new", "confirmed", "preparing", "ready", "out_for_delivery", "completed"];
  const flow = steps(type).map((s) => s.id);
  // map statuses that are not shown as their own step onto the nearest shown one
  let i = flow.indexOf(status);
  if (i === -1) {
    const pos = order.indexOf(status);
    i = flow.findIndex((s) => order.indexOf(s) > pos) - 1;
    if (i < 0) i = flow.length - 1;
  }
  return i;
}

export function OrderTracker({ code, initial, isNew }: { code: string; initial: PublicOrder; isNew: boolean }) {
  const [order, setOrder] = useState(initial);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (order.status === "completed" || order.status === "cancelled") return;
    const t = window.setInterval(async () => {
      const r = await fetch(`/api/orders/${code}`, { cache: "no-store" }).catch(() => null);
      if (r?.ok) setOrder(await r.json());
    }, 10000);
    return () => window.clearInterval(t);
  }, [code, order.status]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (isNew) {
          gsap.fromTo("[data-tick]", { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 1, ease: "back.out(2.2)" });
          gsap.fromTo("[data-ring]", { scale: 0.6, opacity: 0.8 }, { scale: 2.4, opacity: 0, duration: 1.6, repeat: 2, ease: "power2.out" });
        }
        gsap.from("[data-ot]", { y: 28, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", delay: isNew ? 0.4 : 0 });
      });
    },
    { scope: root }
  );

  const cancelled = order.status === "cancelled";
  const flow = steps(order.orderType);
  const at = stepIndex(order.status, order.orderType);

  const summary = [
    `Hi Cake & Cake, this is about my online order #${order.orderNo}.`,
    ...order.items.map((i) => `• ${i.qty} × ${i.name}${i.option ? ` (${i.option})` : ""}`),
    `Total: ${formatINR(order.subtotal)} (${order.orderType === "delivery" ? "Delivery" : "Pickup"})`,
  ].join("\n");

  return (
    <div ref={root} className="mx-auto max-w-2xl px-4 pt-28 pb-24 sm:px-8">
      <div className="text-center">
        <div className="relative mx-auto grid h-24 w-24 place-items-center">
          <span data-ring aria-hidden className="absolute inset-0 rounded-full bg-[#f2a922]/50" />
          <span data-tick className={cn("relative grid h-24 w-24 place-items-center rounded-full text-white shadow-xl", cancelled ? "bg-[#b3261e]" : "bg-[#1f8a3b]")}>
            {cancelled ? <XCircle className="h-12 w-12" /> : <Check className="h-12 w-12" strokeWidth={3} />}
          </span>
        </div>
        <p data-ot className="mt-6 text-xs font-bold tracking-[0.3em] text-[#c97719] uppercase">Order #{order.orderNo}</p>
        <h1 data-ot className="mt-2 font-serif text-4xl font-bold text-[#241410] sm:text-5xl">
          {cancelled ? "This order was cancelled" : isNew ? "Thank you! Order received." : STATUS_LABELS[order.status]}
        </h1>
        {!cancelled && (
          <p data-ot className="mx-auto mt-3 max-w-md text-[#5a4239]">
            We&apos;ll call or WhatsApp you shortly to confirm. You pay {order.orderType === "delivery" ? "on delivery" : "at the shop"}.
          </p>
        )}
      </div>

      {!cancelled && (
        <ol data-ot className="mt-10 grid grid-cols-5 gap-1" aria-label="Order progress">
          {flow.map((s, i) => {
            const done = i <= at;
            return (
              <li key={s.id} className="relative flex flex-col items-center text-center">
                {i > 0 && (
                  <span aria-hidden className="absolute top-5 right-1/2 h-1 w-full -translate-y-1/2 rounded bg-[#e5d2be]">
                    <span className={cn("block h-full rounded bg-[#1f8a3b] transition-all duration-700", done ? "w-full" : "w-0")} />
                  </span>
                )}
                <span
                  className={cn(
                    "relative z-10 grid h-10 w-10 place-items-center rounded-full transition-colors duration-500",
                    done ? "bg-[#1f8a3b] text-white" : "bg-white text-[#5a4239]/50 ring-2 ring-[#e5d2be]",
                    i === at && "ring-4 ring-[#1f8a3b]/25"
                  )}
                >
                  <s.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className={cn("mt-2 text-[11px] leading-tight font-semibold sm:text-xs", done ? "text-[#241410]" : "text-[#5a4239]/60")}>{s.label}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div data-ot className="mt-10 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(38,19,14,.06)]">
        <h2 className="font-serif text-xl font-bold text-[#241410]">Your order</h2>
        <ul className="mt-3 divide-y divide-[#e5d2be]/70">
          {order.items.map((i, k) => (
            <li key={k} className="flex justify-between gap-3 py-2.5 text-sm">
              <span>
                <span className="font-bold text-[#4a0e14]">{i.qty} ×</span> {i.name}
                {i.option && <span className="text-[#5a4239]"> ({i.option})</span>}
              </span>
              <span className="font-semibold">{formatINR(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-[#e5d2be] pt-3">
          <span className="text-[#5a4239]">{order.orderType === "delivery" ? "Delivery" : "Pickup"} · Total</span>
          <span className="font-serif text-2xl font-bold text-[#241410]">{formatINR(order.subtotal)}</span>
        </div>
      </div>

      <div data-ot className="mt-6 grid gap-3 sm:grid-cols-2">
        <a
          href={whatsappLink(summary)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#1f8a3b] font-bold text-white shadow-[0_12px_30px_rgba(31,138,59,.3)]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden /> Send on WhatsApp
        </a>
        <a href={SITE.phoneHref} className="flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-[#4a0e14] font-bold text-[#4a0e14]">
          <Phone className="h-5 w-5" aria-hidden /> Call {SITE.phone}
        </a>
      </div>
      <p data-ot className="mt-6 text-center text-sm text-[#5a4239]">
        Keep this page to check your order. It updates by itself.{" "}
        <Link href="/menu" className="font-semibold text-[#4a0e14] underline">
          Order more
        </Link>
      </p>
    </div>
  );
}
