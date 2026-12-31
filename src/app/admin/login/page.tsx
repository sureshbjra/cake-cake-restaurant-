import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/auth-forms";
import { adminCount, getAdmin } from "@/server/auth";

export default async function LoginPage() {
  await connection();
  if ((await adminCount()) === 0) redirect("/admin/setup");
  if (await getAdmin()) redirect("/admin");
  return <LoginForm />;
}
