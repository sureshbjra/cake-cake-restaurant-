import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, requireAdmin } from "@/server/guard";
import { removeSubscription, saveSubscription, vapidPublicKey } from "@/server/push";

export async function GET(req: NextRequest) {
  const g = await requireAdmin(req);
  if ("response" in g) return g.response;
  return NextResponse.json({ publicKey: await vapidPublicKey() });
}

const subSchema = z.object({
  endpoint: z.string().url().max(1000).refine((u) => u.startsWith("https://"), "Bad endpoint"),
  keys: z.object({ p256dh: z.string().min(20).max(200), auth: z.string().min(8).max(100) }),
});

export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = subSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("This browser sent a subscription we can't use");
  await saveSubscription(g.admin.id, {
    endpoint: parsed.data.endpoint,
    p256dh: parsed.data.keys.p256dh,
    auth: parsed.data.keys.auth,
    userAgent: req.headers.get("user-agent") ?? "",
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const body = (await req.json().catch(() => null)) as { endpoint?: string } | null;
  if (body?.endpoint) await removeSubscription(body.endpoint);
  return NextResponse.json({ ok: true });
}
