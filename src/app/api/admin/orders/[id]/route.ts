import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { setOrderStatus } from "@/server/orders";
import { jsonError, requireAdmin } from "@/server/guard";
import { ORDER_STATUSES } from "@/lib/types";

const schema = z.object({ status: z.enum(ORDER_STATUSES as [string, ...string[]]) });

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/admin/orders/[id]">) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return jsonError("Bad id");
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Bad status");
  const ok = await setOrderStatus(id, parsed.data.status as (typeof ORDER_STATUSES)[number]);
  if (!ok) return jsonError("Order not found", 404);
  return NextResponse.json({ ok: true });
}
