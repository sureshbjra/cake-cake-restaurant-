"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BellRing, BellOff, Volume2 } from "lucide-react";
import { api } from "@/components/admin/api";
import { useToast } from "@/components/admin/ui";

type Perm = "default" | "granted" | "denied" | "unsupported";
type Arrival = { id: number; orderNo: number; customerName: string; orderType: string; total?: number };

interface Alerts {
  on: boolean;
  perm: Perm;
  push: boolean;
  audioBlocked: boolean;
  busy: boolean;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
  test: () => Promise<void>;
  unlockAudio: () => void;
  arrivals: (list: Arrival[]) => void;
  setPending: (n: number) => void;
  setRefresher: (fn: (() => void) | null) => void;
}

const Ctx = createContext<Alerts | null>(null);
export const useAlerts = () => useContext(Ctx);

const KEY = "cc-order-alerts";
const SW_URL = "/admin-sw.js";

function urlB64ToUint8(s: string) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/* A bright two-tone "ding-dong" bell, played twice. Made here, so no sound file is needed. */
function playBell(ctx: AudioContext) {
  const now = ctx.currentTime + 0.05;
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const strike = (t: number, f: number) => {
    [1, 2.01, 3.02, 4.2].forEach((mult, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.value = f * mult;
      const peak = [0.5, 0.22, 0.12, 0.06][i];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 - i * 0.18);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 1.2);
    });
  };
  [0, 1.3].forEach((off) => {
    strike(now + off, 1318.5); // E6
    strike(now + off + 0.32, 1046.5); // C6
    strike(now + off + 0.64, 1568); // G6
  });
}

function drawBadge(n: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  if (!x) return null;
  x.fillStyle = "#4a0e14";
  x.beginPath();
  x.arc(32, 32, 30, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#f2a922";
  x.beginPath();
  x.arc(46, 18, 16, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#26130e";
  x.font = "bold 20px sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(n > 9 ? "9+" : String(n), 46, 19);
  x.fillStyle = "#faf1e6";
  x.font = "bold 22px Georgia, serif";
  x.fillText("C", 24, 40);
  return c.toDataURL("image/png");
}

export function AlertsProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [on, setOn] = useState(false);
  const [perm, setPerm] = useState<Perm>("default");
  const [push, setPush] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const rung = useRef(new Set<number>());
  const refresher = useRef<(() => void) | null>(null);
  const pending = useRef(0);
  const onRef = useRef(false);
  const pushRef = useRef(false);
  const baseTitle = useRef("");
  const baseIcon = useRef<string | null>(null);
  const lastRing = useRef(0);

  const getAudio = useCallback(() => {
    if (!audio.current) {
      const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!A) return null;
      audio.current = new A();
    }
    return audio.current;
  }, []);

  const unlockAudio = useCallback(() => {
    const a = getAudio();
    if (!a) return;
    a.resume()
      .then(() => setAudioBlocked(a.state !== "running"))
      .catch(() => setAudioBlocked(true));
  }, [getAudio]);

  const ring = useCallback(() => {
    if (!onRef.current) return;
    const a = getAudio();
    if (!a) return;
    lastRing.current = Date.now();
    if (a.state !== "running") {
      a.resume().catch(() => null);
      setTimeout(() => setAudioBlocked(a.state !== "running"), 0);
    }
    playBell(a);
  }, [getAudio]);

  const localNotify = useCallback(async (list: Arrival[]) => {
    if (pushRef.current || !document.hidden || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker?.getRegistration(SW_URL).catch(() => undefined);
    for (const o of list) {
      const opts: NotificationOptions = {
        body: `${o.customerName} · ${o.orderType === "delivery" ? "Delivery" : "Pickup"}`,
        tag: `order-${o.id}`,
        requireInteraction: true,
        icon: "/admin-icon-192.png",
        data: { url: "/admin" },
      };
      if (reg) await reg.showNotification(`New order #${o.orderNo}`, opts).catch(() => null);
      else new Notification(`New order #${o.orderNo}`, opts);
    }
  }, []);

  const arrivals = useCallback(
    (list: Arrival[]) => {
      const fresh = list.filter((o) => !rung.current.has(o.id));
      if (!fresh.length) return;
      fresh.forEach((o) => rung.current.add(o.id));
      ring();
      localNotify(fresh);
    },
    [ring, localNotify]
  );

  /* Tab title and icon show how many orders wait to be confirmed. */
  const setPending = useCallback((n: number) => {
    pending.current = n;
    if (!baseTitle.current) baseTitle.current = document.title;
    const link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (link && baseIcon.current === null) baseIcon.current = link.href;
    if (n > 0) {
      document.title = `(${n}) New order${n > 1 ? "s" : ""}! · ${baseTitle.current}`;
      const url = drawBadge(n);
      if (url) {
        let l = link;
        if (!l) {
          l = document.createElement("link");
          l.rel = "icon";
          document.head.appendChild(l);
        }
        l.href = url;
      }
    } else {
      document.title = baseTitle.current;
      if (link && baseIcon.current) link.href = baseIcon.current;
    }
  }, []);

  const setRefresher = useCallback((fn: (() => void) | null) => {
    refresher.current = fn;
  }, []);

  /* Remember the choice, check what this browser allows, and listen to the service worker. */
  useEffect(() => {
    const supported = typeof Notification !== "undefined" && "serviceWorker" in navigator;
    const saved = localStorage.getItem(KEY) === "1";
    const t = setTimeout(async () => {
      setPerm(supported ? (Notification.permission as Perm) : "unsupported");
      onRef.current = saved;
      setOn(saved);
      if (saved) {
        const a = getAudio();
        setAudioBlocked(!!a && a.state !== "running");
      }
      if (supported) {
        const reg = await navigator.serviceWorker.getRegistration(SW_URL).catch(() => undefined);
        const sub = await reg?.pushManager?.getSubscription().catch(() => null);
        pushRef.current = !!sub;
        setPush(!!sub);
      }
    }, 0);
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type?: string; payload?: { type?: string; id?: number } };
      if (d?.type !== "cc-push") return;
      if (d.payload?.type === "test") ring();
      if (d.payload?.type === "new-order") {
        if (d.payload.id && !rung.current.has(d.payload.id)) {
          rung.current.add(d.payload.id);
          ring();
        }
        refresher.current?.();
      }
    };
    navigator.serviceWorker?.addEventListener("message", onMsg);
    // Browsers keep sound off until the page is touched; the first tap turns it back on.
    const wake = () => {
      if (onRef.current) unlockAudio();
    };
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    return () => {
      clearTimeout(t);
      navigator.serviceWorker?.removeEventListener("message", onMsg);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
    };
  }, [getAudio, ring, unlockAudio]);

  /* Reminder: while an order still waits to be confirmed, ring again every minute. */
  useEffect(() => {
    const t = window.setInterval(() => {
      if (onRef.current && pending.current > 0 && Date.now() - lastRing.current > 55_000) ring();
    }, 15_000);
    return () => window.clearInterval(t);
  }, [ring]);

  const subscribePush = useCallback(async () => {
    const reg = await navigator.serviceWorker.register(SW_URL, { scope: "/" });
    await navigator.serviceWorker.ready;
    if (!reg.pushManager) return false;
    const { publicKey } = await api<{ publicKey: string | null }>("/api/admin/push");
    if (!publicKey) return false;
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      // A key from before (e.g. the server made a new one): start over.
      const old = sub.options.applicationServerKey;
      const same = old && btoa(String.fromCharCode(...new Uint8Array(old))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") === publicKey;
      if (!same) {
        await sub.unsubscribe().catch(() => null);
        sub = null;
      }
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(publicKey) });
    await api("/api/admin/push", "POST", sub.toJSON());
    return true;
  }, []);

  const enable = useCallback(async () => {
    setBusy(true);
    unlockAudio();
    onRef.current = true;
    setOn(true);
    localStorage.setItem(KEY, "1");
    try {
      if (typeof Notification === "undefined" || !("serviceWorker" in navigator)) {
        setPerm("unsupported");
        toast("Sound is on. This browser can't show notifications.", "info");
        return;
      }
      const p = (await Notification.requestPermission()) as Perm;
      setPerm(p);
      if (p !== "granted") {
        toast("Sound is on. Notifications are blocked for this site in the browser.", "info");
        return;
      }
      let ok = false;
      try {
        ok = await subscribePush();
      } catch (e) {
        console.warn("push subscribe failed", e);
        await navigator.serviceWorker.register(SW_URL, { scope: "/" }).catch(() => null);
      }
      pushRef.current = ok;
      setPush(ok);
      toast(ok ? "Alerts on: sound and Chrome notifications" : "Alerts on. Notifications work while the dashboard is open.");
    } finally {
      setBusy(false);
    }
  }, [subscribePush, toast, unlockAudio]);

  const disable = useCallback(async () => {
    setBusy(true);
    onRef.current = false;
    setOn(false);
    localStorage.removeItem(KEY);
    try {
      const reg = await navigator.serviceWorker?.getRegistration(SW_URL);
      const sub = await reg?.pushManager?.getSubscription();
      if (sub) {
        await api("/api/admin/push", "DELETE", { endpoint: sub.endpoint }).catch(() => null);
        await sub.unsubscribe().catch(() => null);
      }
      pushRef.current = false;
      setPush(false);
      toast("New-order alerts off on this device");
    } finally {
      setBusy(false);
    }
  }, [toast]);

  const test = useCallback(async () => {
    unlockAudio();
    if (pushRef.current) {
      try {
        const r = await api<{ sent: number; total: number }>("/api/admin/push/test", "POST");
        if (r.sent > 0) {
          toast("Test sent. A notification and sound should come in a few seconds.");
          return;
        }
      } catch (e) {
        toast((e as Error).message, "err");
      }
    }
    ring();
    if (perm === "granted") {
      const reg = await navigator.serviceWorker?.getRegistration(SW_URL).catch(() => undefined);
      const opts = { body: "New orders will show like this, with a sound.", tag: "cc-test", icon: "/admin-icon-192.png" };
      if (reg) await reg.showNotification("Test alert · Cake & Cake", opts).catch(() => null);
      else new Notification("Test alert · Cake & Cake", opts);
    }
  }, [perm, ring, toast, unlockAudio]);

  const value = useMemo<Alerts>(
    () => ({ on, perm, push, audioBlocked, busy, enable, disable, test, unlockAudio, arrivals, setPending, setRefresher }),
    [on, perm, push, audioBlocked, busy, enable, disable, test, unlockAudio, arrivals, setPending, setRefresher]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The strip under the dashboard header, on every tab. */
export function AlertsBar() {
  const a = useAlerts();
  if (!a) return null;
  if (!a.on) {
    return (
      <div className="bg-[#f2a922] text-[#26130e]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <BellOff className="h-5 w-5 shrink-0" aria-hidden /> New-order alerts are off on this device.
          </p>
          <button type="button" disabled={a.busy} onClick={a.enable} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#26130e] px-5 text-sm font-bold text-[#faf1e6] disabled:opacity-60">
            <BellRing className="h-4 w-4" aria-hidden /> Turn on sound and notifications
          </button>
        </div>
      </div>
    );
  }
  const where = a.push
    ? "Sound and Chrome notifications are on, even on other tabs."
    : a.perm === "denied"
      ? "Sound is on. Chrome is blocking notifications for this site: click the lock icon by the address, then allow Notifications."
      : a.perm === "unsupported"
        ? "Sound is on. This browser can't show notifications."
        : "Sound is on. Notifications show while this dashboard is open.";
  return (
    <div className="border-b border-[#e5d2be] bg-[#fbf5ec]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2 text-sm">
        <BellRing className="h-4 w-4 shrink-0 text-[#1f8a3b]" aria-hidden />
        <p className="min-w-0 flex-1 text-[#241410]">{where}</p>
        {a.audioBlocked && (
          <button type="button" onClick={a.unlockAudio} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f2a922] px-3 font-semibold text-[#26130e]">
            <Volume2 className="h-4 w-4" aria-hidden /> Tap to allow sound
          </button>
        )}
        {a.perm === "default" && (
          <button type="button" disabled={a.busy} onClick={a.enable} className="h-9 rounded-full bg-[#4a0e14] px-3 font-semibold text-[#faf1e6]">
            Allow notifications
          </button>
        )}
        <button type="button" disabled={a.busy} onClick={a.test} className="h-9 rounded-full border border-[#4a0e14]/30 px-3 font-semibold text-[#4a0e14]">
          Test alert
        </button>
        <button type="button" disabled={a.busy} onClick={a.disable} className="h-9 rounded-full px-3 font-semibold text-[#5a4239] underline">
          Turn off
        </button>
      </div>
    </div>
  );
}
