import { NextResponse, type NextRequest } from "next/server";
import { destroyCustomerSession } from "@/server/customer";
import { jsonError, sameOrigin } from "@/server/guard";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return jsonError("Bad origin", 403);
  await destroyCustomerSession();
  return NextResponse.json({ ok: true });
}
