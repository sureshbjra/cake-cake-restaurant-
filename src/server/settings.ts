import { query } from "@/lib/db";
import type { ShopSettings } from "@/lib/types";

export async function getSettings(): Promise<ShopSettings> {
  const rows = await query<{ key: string; value: unknown }>("SELECT key, value FROM settings");
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    acceptingOrders: map.get("accepting_orders") !== false,
    pickupEnabled: map.get("pickup_enabled") !== false,
    deliveryEnabled: map.get("delivery_enabled") !== false,
    orderNotice: typeof map.get("order_notice") === "string" ? (map.get("order_notice") as string) : "",
  };
}

const KEY_MAP: Record<keyof ShopSettings, string> = {
  acceptingOrders: "accepting_orders",
  pickupEnabled: "pickup_enabled",
  deliveryEnabled: "delivery_enabled",
  orderNotice: "order_notice",
};

export async function updateSettings(patch: Partial<ShopSettings>) {
  for (const [k, v] of Object.entries(patch) as [keyof ShopSettings, unknown][]) {
    if (v === undefined) continue;
    await query(
      `INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [KEY_MAP[k], JSON.stringify(v)]
    );
  }
}
