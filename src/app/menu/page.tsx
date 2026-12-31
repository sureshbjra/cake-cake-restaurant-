import type { Metadata } from "next";
import { connection } from "next/server";
import { PublicShell } from "@/components/site/public-shell";
import { MenuExperience } from "@/components/menu/menu-experience";
import { getMenu } from "@/server/menu";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Menu & Online Order | Cake & Cake, Nithiravilai",
  description:
    "Full menu with prices: Arabic mandi, alfaham, biryani, shawarma, parotta, Chinese, milk shakes, mojitos, fresh juices, falooda and more. Order online.",
};

export default async function MenuPage() {
  await connection();
  const [menu, settings] = await Promise.all([getMenu(), getSettings()]);
  return (
    <PublicShell>
      <MenuExperience categories={menu} acceptingOrders={settings.acceptingOrders} notice={settings.orderNotice} />
    </PublicShell>
  );
}
