import { NextResponse, type NextRequest } from "next/server";
import { getMenu } from "@/server/menu";
import { requireAdmin } from "@/server/guard";

export async function GET(req: NextRequest) {
  const g = await requireAdmin(req);
  if ("response" in g) return g.response;
  return NextResponse.json({ categories: await getMenu({ includeHidden: true }) }, { headers: { "Cache-Control": "no-store" } });
}
