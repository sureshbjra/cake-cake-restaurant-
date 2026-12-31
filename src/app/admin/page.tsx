import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminDashboard } from "@/components/admin/dashboard";
import { adminCount, getAdmin } from "@/server/auth";
import { getMenu } from "@/server/menu";
import { getSettings } from "@/server/settings";
import { listOrders, orderStats } from "@/server/orders";

export default async function AdminPage() {
  await connection();
  if ((await adminCount()) === 0) redirect("/admin/setup");
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const [menu, settings, orders, stats] = await Promise.all([
    getMenu({ includeHidden: true }),
    getSettings(),
    listOrders({ status: "active", limit: 150 }),
    orderStats(),
  ]);
  return <AdminDashboard username={admin.username} initialMenu={menu} initialSettings={settings} initialOrders={orders} initialStats={stats} />;
}
