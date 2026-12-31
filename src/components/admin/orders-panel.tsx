"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, Bike, MessageCircle, Phone, RefreshCw, Store } from "lucide-react";
import type { Order, OrderStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";
import { api } from "@/components/admin/api";
import { useToast } from "@/components/admin/ui";

export interface OrderStats {
  counts: Record<string, number>;
  todayCount: number;
  todayTotal: number;
}

const FILTERS: { id: string; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "new", label: "New" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "all", label: "All" },
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-[#f2a922] text-[#26130e]",
  confirmed: "bg-[#2563eb] text-white",
  preparing: "bg-[#9333ea] text-white",
  ready: "bg-[#0d9488] text-white",
  out_for_delivery: "bg-[#0d9488] text-white",
  completed: "bg-[#1f8a3b] text-white",
  cancelled: "bg-[#6b7280] text-white",
};

function nextStep(o: Order): { status: OrderStatus; label: string } | null {
  switch (o.status) {
    case "new":
      return { status: "confirmed", label: "Confirm order" };
    case "confirmed":
      return { status: "preparing", label: "Start preparing" };
    case "preparing":
      return o.orderType === "delivery" ? { status: "out_for_delivery", label: "Out for delivery" } : { status: "ready", label: "Ready to collect" };
    case "ready":
    case "out_for_delivery":
      return { status: "completed", label: "Mark completed" };
    default:
      return null;
  }
}

function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
}

function chime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.18, 0.36].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = [880, 1175, 1568][i];
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.35);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.4);
    });
  } catch {
    /* sound is optional */
  }
}

export function OrdersPanel({
  initialOrders,
  initialStats,
  onNewCount,
}: {
  initialOrders: Order[];
  initialStats: OrderStats;
  onNewCount: (n: number) => void;
}) {
  const [filter, setFilter] = useState("active");
  const [orders, setOrders] = useState(initialOrders);
  const [stats, setStats] = useState(initialStats);
  const [sound, setSound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const seen = useRef(new Set(initialOrders.map((o) => o.id)));
  const toast = useToast();

  const load = useCallback(
    async (f = filter) => {
      setLoading(true);
      try {
        const d = await api<{ orders: Order[]; stats: OrderStats }>(`/api/admin/orders?status=${f}`);
        const arrivals = d.orders.filter((o) => o.status === "new" && !seen.current.has(o.id));
        d.orders.forEach((o) => seen.current.add(o.id));
        if (arrivals.length) {
          setFresh((s) => new Set([...s, ...arrivals.map((a) => a.id)]));
          toast(`${arrivals.length} new order${arrivals.length > 1 ? "s" : ""}!`, "info");
          if (sound) chime();
        }
        setOrders(d.orders);
        setStats(d.stats);
        onNewCount(d.stats.counts.new ?? 0);
      } catch {
        /* keep the last list on a network blip */
      } finally {
        setLoading(false);
      }
    },
    [filter, sound, toast, onNewCount]
  );

  useEffect(() => {
    const t = window.setInterval(() => load(), 10000);
    return () => window.clearInterval(t);
  }, [load]);

  async function setStatus(o: Order, status: OrderStatus) {
    if (status === "cancelled" && !window.confirm(`Cancel order #${o.orderNo}?`)) return;
    try {
      await api(`/api/admin/orders/${o.id}`, "PATCH", { status });
      setFresh((s) => {
        const n = new Set(s);
        n.delete(o.id);
        return n;
      });
      toast(`#${o.orderNo}: ${STATUS_LABELS[status]}`);
      load();
    } catch (e) {
      toast((e as Error).message, "err");
    }
  }

  const active = (stats.counts.new ?? 0) + (stats.counts.confirmed ?? 0) + (stats.counts.preparing ?? 0) + (stats.counts.ready ?? 0) + (stats.counts.out_for_delivery ?? 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: "Today's orders", value: String(stats.todayCount) },
          { label: "Today's sales", value: formatINR(stats.todayTotal) },
          { label: "Open now", value: String(active) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-3 shadow-sm sm:p-4">
            <p className="text-[11px] font-semibold text-[#5a4239] sm:text-xs">{s.label}</p>
            <p className="mt-1 font-serif text-xl font-bold sm:text-3xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                load(f.id);
              }}
              className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold", filter === f.id ? "bg-[#4a0e14] text-[#faf1e6]" : "bg-white text-[#5a4239]")}
            >
              {f.label}
              {f.id === "new" && stats.counts.new ? ` (${stats.counts.new})` : ""}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setSound((s) => { if (!s) chime(); return !s; })} className={cn("grid h-10 w-10 place-items-center rounded-full", sound ? "bg-[#1f8a3b] text-white" : "bg-white text-[#5a4239]")} aria-label={sound ? "Turn new-order sound off" : "Turn new-order sound on"} title="New-order sound">
          {sound ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
        </button>
        <button type="button" onClick={() => load()} className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#5a4239]" aria-label="Refresh">
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </button>
      </div>
      {!sound && <p className="-mt-2 text-xs text-[#5a4239]">Tip: tap the bell to hear a sound when a new order comes in. The list refreshes by itself.</p>}

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center text-[#5a4239]">No orders here yet.</div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {orders.map((o) => {
              const next = nextStep(o);
              const wa = `https://wa.me/91${o.phone}?text=${encodeURIComponent(`Hi ${o.customerName}, this is Cake & Cake about your order #${o.orderNo}.`)}`;
              return (
                <motion.li
                  key={o.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className={cn("flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm ring-2", fresh.has(o.id) ? "ring-[#f2a922]" : "ring-transparent")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-serif text-2xl font-bold">#{o.orderNo}</p>
                      <p className="text-xs text-[#5a4239]">{timeAgo(o.createdAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={cn("rounded-full px-3 py-1 text-xs font-bold", STATUS_STYLE[o.status])}>{STATUS_LABELS[o.status]}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5a4239]">
                        {o.orderType === "delivery" ? <Bike className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
                        {o.orderType === "delivery" ? "Delivery" : "Pickup"}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#faf1e6] p-3">
                    <p className="font-bold">{o.customerName}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <a href={`tel:+91${o.phone}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#4a0e14] px-3 py-1.5 text-sm font-semibold text-[#faf1e6]">
                        <Phone className="h-3.5 w-3.5" /> {o.phone}
                      </a>
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#1f8a3b] px-3 py-1.5 text-sm font-semibold text-white">
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </div>
                    {o.address && <p className="mt-2 text-sm"><span className="font-semibold">Address:</span> {o.address}</p>}
                    {o.notes && <p className="mt-1 text-sm"><span className="font-semibold">Note:</span> {o.notes}</p>}
                  </div>
                  <ul className="text-sm">
                    {o.items.map((i) => (
                      <li key={i.id} className="flex justify-between gap-2 py-0.5">
                        <span>
                          <b>{i.qty}×</b> {i.name}
                          {i.optionLabel && <span className="text-[#5a4239]"> ({i.optionLabel})</span>}
                        </span>
                        <span>{formatINR(i.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between border-t border-[#e5d2be] pt-2">
                    <span className="text-sm text-[#5a4239]">Total</span>
                    <span className="font-serif text-xl font-bold">{formatINR(o.subtotal)}</span>
                  </div>
                  {(next || (o.status !== "completed" && o.status !== "cancelled")) && (
                    <div className="flex gap-2">
                      {next && (
                        <button type="button" onClick={() => setStatus(o, next.status)} className="min-h-11 flex-1 rounded-full bg-[#4a0e14] text-sm font-bold text-[#faf1e6]">
                          {next.label}
                        </button>
                      )}
                      {o.status !== "completed" && o.status !== "cancelled" && (
                        <button type="button" onClick={() => setStatus(o, "cancelled")} className="min-h-11 rounded-full border border-[#b3261e]/40 px-4 text-sm font-semibold text-[#b3261e]">
                          Cancel
                        </button>
                      )}
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
