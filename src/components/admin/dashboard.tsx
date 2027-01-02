"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, ExternalLink, LogOut, Settings2, UtensilsCrossed } from "lucide-react";
import type { MenuCategory, Order, ShopSettings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MughalLogo } from "@/components/mughlai-ornaments";
import { ToastProvider } from "@/components/admin/ui";
import { AlertsBar, AlertsProvider } from "@/components/admin/order-alerts";
import { OrdersPanel, type OrderStats } from "@/components/admin/orders-panel";
import { MenuPanel } from "@/components/admin/menu-panel";
import { SettingsPanel } from "@/components/admin/settings-panel";
import { api } from "@/components/admin/api";

type Tab = "orders" | "menu" | "settings";

export function AdminDashboard(props: {
  username: string;
  initialMenu: MenuCategory[];
  initialSettings: ShopSettings;
  initialOrders: Order[];
  initialStats: OrderStats;
}) {
  const [tab, setTab] = useState<Tab>("orders");
  const [newCount, setNewCount] = useState(props.initialStats.counts.new ?? 0);
  const router = useRouter();

  const tabs: { id: Tab; label: string; icon: typeof ClipboardList; badge?: number }[] = [
    { id: "orders", label: "Orders", icon: ClipboardList, badge: newCount },
    { id: "menu", label: "Menu & prices", icon: UtensilsCrossed },
    { id: "settings", label: "Settings", icon: Settings2 },
  ];

  return (
    <ToastProvider>
      <AlertsProvider>
      <header className="sticky top-0 z-40 bg-[#26130e] text-[#faf1e6] shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <MughalLogo light />
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="hidden items-center gap-1.5 rounded-full border border-white/20 px-3 py-2 text-sm sm:inline-flex">
              <ExternalLink className="h-4 w-4" aria-hidden /> View site
            </a>
            <button
              type="button"
              onClick={async () => {
                await api("/api/admin/logout", "POST").catch(() => null);
                router.replace("/admin/login");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-sm"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 px-2" aria-label="Dashboard">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={cn(
                "relative flex flex-1 items-center justify-center gap-2 border-b-[3px] px-3 py-3 text-sm font-semibold sm:flex-none sm:px-5",
                tab === t.id ? "border-[#f2a922] text-[#f2a922]" : "border-transparent text-[#faf1e6]/70"
              )}
            >
              <t.icon className="h-4 w-4" aria-hidden />
              <span>{t.label}</span>
              {!!t.badge && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#f2a922] px-1 text-[11px] font-bold text-[#26130e]">{t.badge}</span>}
            </button>
          ))}
        </nav>
      </header>
      <AlertsBar />
      <main className="mx-auto max-w-6xl px-3 py-5 pb-24 sm:px-4">
        <div hidden={tab !== "orders"}>
          <OrdersPanel initialOrders={props.initialOrders} initialStats={props.initialStats} onNewCount={setNewCount} />
        </div>
        {tab === "menu" && <MenuPanel initial={props.initialMenu} />}
        {tab === "settings" && <SettingsPanel initial={props.initialSettings} username={props.username} />}
      </main>
      </AlertsProvider>
    </ToastProvider>
  );
}
