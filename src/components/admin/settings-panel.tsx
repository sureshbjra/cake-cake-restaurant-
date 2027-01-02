"use client";

import { useState } from "react";
import type { ShopSettings } from "@/lib/types";
import { api } from "@/components/admin/api";
import { Switch, useToast } from "@/components/admin/ui";
import { GoogleSettings } from "@/components/admin/google-settings";

export function SettingsPanel({ initial, username }: { initial: ShopSettings; username: string }) {
  const [s, setS] = useState(initial);
  const [notice, setNotice] = useState(initial.orderNotice);
  const [pw, setPw] = useState({ current: "", next: "" });
  const toast = useToast();

  async function patch(p: Partial<ShopSettings>, msg: string) {
    const before = s;
    setS({ ...s, ...p });
    try {
      setS(await api<ShopSettings>("/api/admin/settings", "PATCH", p));
      toast(msg);
    } catch (e) {
      setS(before);
      toast((e as Error).message, "err");
    }
  }

  const rows: { key: keyof ShopSettings; label: string; hint: string }[] = [
    { key: "acceptingOrders", label: "Taking online orders", hint: "Switch off when the kitchen is closed or too busy. The menu still shows." },
    { key: "pickupEnabled", label: "Pickup from the restaurant", hint: "Customers collect at the counter." },
    { key: "deliveryEnabled", label: "Home delivery", hint: "Customers give their address and you call to confirm." },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h3 className="font-serif text-xl font-bold">Online orders</h3>
        <div className="mt-3 flex flex-col divide-y divide-[#efe1d1]">
          {rows.map((r) => (
            <div key={r.key} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="font-semibold">{r.label}</p>
                <p className="text-sm text-[#5a4239]">{r.hint}</p>
              </div>
              <Switch checked={s[r.key] as boolean} onChange={(v) => patch({ [r.key]: v }, `${r.label}: ${v ? "on" : "off"}`)} label={r.label} />
            </div>
          ))}
        </div>
        <form
          className="mt-3 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            patch({ orderNotice: notice }, notice.trim() ? "Notice saved" : "Notice removed");
          }}
        >
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Notice on the order page <span className="font-normal text-[#5a4239]">(optional, e.g. &quot;Biryani orders close at 9 pm&quot;)</span>
            <textarea className="input min-h-20" maxLength={300} value={notice} onChange={(e) => setNotice(e.target.value)} />
          </label>
          <button type="submit" className="h-11 self-start rounded-full bg-[#4a0e14] px-5 text-sm font-bold text-[#faf1e6]">
            Save notice
          </button>
        </form>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h3 className="font-serif text-xl font-bold">Your account</h3>
        <p className="mt-1 text-sm text-[#5a4239]">
          Signed in as <b>{username}</b>.
        </p>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api("/api/admin/password", "POST", pw);
              setPw({ current: "", next: "" });
              toast("Password changed");
            } catch (err) {
              toast((err as Error).message, "err");
            }
          }}
        >
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Current password
            <input className="input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            New password <span className="font-normal text-[#5a4239]">(at least 10 characters)</span>
            <input className="input" type="password" autoComplete="new-password" minLength={10} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          </label>
          <button type="submit" disabled={!pw.current || pw.next.length < 10} className="h-11 self-start rounded-full border border-[#4a0e14]/30 px-5 text-sm font-semibold disabled:opacity-50">
            Change password
          </button>
        </form>
      </section>
      <GoogleSettings />
    </div>
  );
}
