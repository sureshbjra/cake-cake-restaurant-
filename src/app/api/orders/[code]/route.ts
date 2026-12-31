import { NextResponse, type NextRequest } from "next/server";
import { getOrderByCode } from "@/server/orders";
import { jsonError } from "@/server/guard";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/orders/[code]">) {
  const { code } = await ctx.params;
  const order = await getOrderByCode(code);
  if (!order) return jsonError("Order not found", 404);
  // Only what the customer needs; no internal ids.
  return NextResponse.json(
    {
      orderNo: order.orderNo,
      status: order.status,
      orderType: order.orderType,
      subtotal: order.subtotal,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items.map((i) => ({ name: i.name, option: i.optionLabel, qty: i.qty, lineTotal: i.lineTotal })),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
