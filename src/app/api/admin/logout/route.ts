import { NextResponse, type NextRequest } from "next/server";
import { destroySession } from "@/server/auth";
import { jsonError, sameOrigin } from "@/server/guard";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return jsonError("Bad origin", 403);
  await destroySession();
  return NextResponse.json({ ok: true });
}
