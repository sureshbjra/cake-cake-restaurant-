import type { Metadata } from "next";
import { connection } from "next/server";
import { PublicShell } from "@/components/site/public-shell";
import { AccountView } from "@/components/account/account-view";
import { customerOrders, getCustomer } from "@/server/customer";
import { googleEnabled } from "@/server/google";

export const metadata: Metadata = { title: "Your account | Cake & Cake", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const [customer, enabled, sp] = await Promise.all([getCustomer(), googleEnabled("customer"), searchParams]);
  const orders = customer ? await customerOrders(customer.id) : [];
  const msg = typeof sp.google === "string" ? sp.google : "";
  return (
    <PublicShell>
      <AccountView customer={customer} googleOn={enabled} orders={orders} message={msg} />
    </PublicShell>
  );
}
