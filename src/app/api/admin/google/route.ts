import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { addAdminGoogle, CALLBACK_PATH, getGoogleConfig, listAdminGoogle, removeAdminGoogle, saveGoogleConfig, siteOrigin } from "@/server/google";
import { canEncrypt } from "@/server/secret-box";
import { jsonError, requireAdmin } from "@/server/guard";

async function payload(req: NextRequest) {
  const origin = siteOrigin(req);
  return {
    ...(await getGoogleConfig()),
    allowed: await listAdminGoogle(),
    origin,
    redirectUri: origin + CALLBACK_PATH,
    canStoreSecret: canEncrypt(),
  };
}

export async function GET(req: NextRequest) {
  const g = await requireAdmin(req);
  if ("response" in g) return g.response;
  return NextResponse.json(await payload(req));
}

const patchSchema = z
  .object({
    clientId: z
      .string()
      .trim()
      .max(200)
      .refine((s) => s === "" || /^[\w.-]+\.apps\.googleusercontent\.com$/.test(s), "That doesn't look like a Google Client ID (it ends in .apps.googleusercontent.com)"),
    clientSecret: z.string().trim().max(200),
    customerEnabled: z.boolean(),
    adminEnabled: z.boolean(),
  })
  .partial();

export async function PATCH(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the Google settings");
  if (parsed.data.clientSecret && !canEncrypt()) return jsonError("The server has no key to lock the secret with. Set APP_SECRET in .env first.", 500);
  const cur = await getGoogleConfig();
  const willHave = {
    clientId: parsed.data.clientId ?? cur.clientId,
    secret: parsed.data.clientSecret !== undefined ? !!parsed.data.clientSecret : cur.hasSecret,
  };
  if ((parsed.data.customerEnabled || parsed.data.adminEnabled) && (!willHave.clientId || !willHave.secret)) {
    return jsonError("Save the Client ID and Client secret first");
  }
  await saveGoogleConfig(parsed.data);
  return NextResponse.json(await payload(req));
}

const emailSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a full email address").max(200) });

export async function POST(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = emailSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Enter a full email address");
  await addAdminGoogle(parsed.data.email, g.admin.id);
  return NextResponse.json(await payload(req));
}

export async function DELETE(req: NextRequest) {
  const g = await requireAdmin(req, { mutating: true });
  if ("response" in g) return g.response;
  const parsed = emailSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Enter a full email address");
  await removeAdminGoogle(parsed.data.email);
  return NextResponse.json(await payload(req));
}
