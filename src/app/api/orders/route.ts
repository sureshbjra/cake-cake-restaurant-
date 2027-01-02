import { after, NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createOrder, OrderError } from "@/server/orders";
import { getSettings } from "@/server/settings";
import { getCustomer } from "@/server/customer";
import { notifyNewOrder } from "@/server/push";
import { siteOrigin } from "@/server/google";
import { clientIp, jsonError, rateLimit, sameOrigin } from "@/server/guard";

const schema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+?91)(?=\d{10}$)/, ""))
    .refine((s) => /^[6-9]\d{9}$/.test(s), "Please enter a 10-digit mobile number"),
  orderType: z.enum(["pickup", "delivery"]),
  address: z.string().trim().max(400).default(""),
  notes: z.string().trim().max(400).default(""),
  website: z.string().max(200).optional(), // honeypot: real people leave it empty
  lines: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        option: z.string().max(40).nullable(),
        qty: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty")
    .max(60),
});

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return jsonError("Bad origin", 403);
  if (!rateLimit(`order:${clientIp(req)}`, 6, 10 * 60_000)) {
    return jsonError("Too many orders from this connection. Please call us to order.", 429);
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid request");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Please check your details");
  const data = parsed.data;
  if (data.website) return jsonError("Invalid request");

  const settings = await getSettings();
  if (!settings.acceptingOrders) return jsonError("Online ordering is paused right now. Please call us to order.", 409);
  if (data.orderType === "pickup" && !settings.pickupEnabled) return jsonError("Pickup is not available right now.");
  if (data.orderType === "delivery" && !settings.deliveryEnabled) return jsonError("Delivery is not available right now.");
  if (data.orderType === "delivery" && data.address.length < 8) return jsonError("Please enter your delivery address");

  try {
    const out = await createOrder({
      customerName: data.customerName,
      phone: data.phone,
      orderType: data.orderType,
      address: data.orderType === "delivery" ? data.address : "",
      notes: data.notes,
      customerId: (await getCustomer())?.id ?? null,
      lines: data.lines,
    });
    const origin = siteOrigin(req);
    // Tell the dashboard browsers after the customer has their answer.
    after(() => notifyNewOrder(out.publicCode, origin).catch((e) => console.error("new-order push failed", e)));
    return NextResponse.json(out, { status: 201 });
  } catch (e) {
    if (e instanceof OrderError) return jsonError(e.message, e.status);
    console.error("order failed", e);
    return jsonError("Something went wrong. Please call us to order.", 500);
  }
}
