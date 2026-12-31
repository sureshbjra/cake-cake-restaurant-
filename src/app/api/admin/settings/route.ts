import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSettings, updateSettings } from "@/server/settings";
import { jsonError, requireAdmin } from "@/server/guard";

const schema = z
  .object({
    acceptingOrders: z.boolean(),
    pickupEnabled: z.boolean(),
    deliveryEnabled: z.boolean(),
    orderNotice: z.string().trim().max(300),
  })
  .partial();

export async function GET(req: NextRequest) {
  const g = await requireAdmin(req);
  if ("response" in g) return g.response;
  return NextResponse.json(await getSettings());
}

export async function PATCH(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Check the settings");
  await updateSettings(parsed.data);
  return NextResponse.json(await getSettings());
}
