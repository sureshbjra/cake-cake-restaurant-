import { NextResponse, type NextRequest } from "next/server";
import { jsonError, rateLimit, requireAdmin } from "@/server/guard";
import { pushToAll } from "@/server/push";
import { siteOrigin } from "@/server/google";

/** Sends a test notification to this admin's browsers. */
export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  if (!rateLimit(`push-test:${g.admin.id}`, 10, 10 * 60_000)) return jsonError("Too many tests. Wait a few minutes.", 429);
  const r = await pushToAll(
    { type: "test", id: 0, title: "Test alert · Cake & Cake", body: "New orders will show like this, with a sound.", url: "/admin" },
    siteOrigin(req),
    g.admin.id
  );
  return NextResponse.json(r);
}
