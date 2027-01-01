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

export default async function MenuPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const [menu, settings, sp] = await Promise.all([getMenu(), getSettings(), searchParams]);
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const section = menu.some((c) => c.slug === one(sp.section)) ? one(sp.section) : null;
  const kitchen = one(sp.kitchen);
  const group = kitchen === "restaurant" || kitchen === "juice-bar" ? kitchen : "all";
  return (
    <PublicShell>
      <MenuExperience
        key={`${section ?? ""}|${group}`}
        categories={menu}
        acceptingOrders={settings.acceptingOrders}
        notice={settings.orderNotice}
        initialSection={section}
        initialGroup={group}
      />
    </PublicShell>
  );
}
