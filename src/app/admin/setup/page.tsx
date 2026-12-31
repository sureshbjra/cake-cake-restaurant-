import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SetupForm } from "@/components/admin/auth-forms";
import { adminCount, getAdmin } from "@/server/auth";

export default async function SetupPage() {
  await connection();
  if ((await adminCount()) > 0) {
    if (await getAdmin()) redirect("/admin");
    return (
      <div className="grid min-h-dvh place-items-center px-4 text-center">
        <div>
          <h1 className="font-serif text-3xl font-bold">Already set up</h1>
          <p className="mt-2 text-[#5a4239]">The owner login exists.</p>
          <Link href="/admin/login" className="mt-5 inline-flex rounded-full bg-[#4a0e14] px-6 py-3 font-bold text-[#faf1e6]">
            Sign in
          </Link>
        </div>
      </div>
    );
  }
  return <SetupForm />;
}
