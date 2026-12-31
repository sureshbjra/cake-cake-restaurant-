import { NextResponse, type NextRequest } from "next/server";
import { listOrders, orderStats } from "@/server/orders";
import { requireAdmin } from "@/server/guard";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

export async function GET(req: NextRequest) {
  const g = await requireAdmin(req);
  if ("response" in g) return g.response;
  const s = req.nextUrl.searchParams.get("status") ?? "active";
  const status = s === "all" || s === "active" || ORDER_STATUSES.includes(s as OrderStatus) ? (s as OrderStatus | "all" | "active") : "active";
  const [orders, stats] = await Promise.all([listOrders({ status, limit: 150 }), orderStats()]);
  return NextResponse.json({ orders, stats }, { headers: { "Cache-Control": "no-store" } });
}
