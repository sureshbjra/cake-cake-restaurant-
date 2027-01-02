import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/auth-forms";
import { adminCount, getAdmin } from "@/server/auth";
import { googleEnabled } from "@/server/google";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  if ((await adminCount()) === 0) redirect("/admin/setup");
  if (await getAdmin()) redirect("/admin");
  const sp = await searchParams;
  return <LoginForm googleOn={await googleEnabled("admin")} message={typeof sp.google === "string" ? sp.google : ""} />;
}
