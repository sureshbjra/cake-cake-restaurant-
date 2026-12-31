import { connection } from "next/server";
import { PublicShell } from "@/components/site/public-shell";
import { HomeExperience, type HomeData } from "@/components/home/home-experience";
import { getFeatured, getMenu } from "@/server/menu";
import { getSettings } from "@/server/settings";

export default async function HomePage() {
  await connection();
  const [menu, featured, settings] = await Promise.all([getMenu(), getFeatured(12), getSettings()]);
  const tiles = menu
    .filter((c) => c.items.length > 0)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      group: c.group,
      count: c.items.length,
      image: (c.items.find((i) => i.featured && i.image) ?? c.items.find((i) => i.image))?.image ?? "",
      from: Math.min(...c.items.map((i) => i.price)),
    }));
  const count = (g: "juice-bar" | "restaurant") =>
    menu.filter((c) => c.group === g).reduce((n, c) => n + c.items.length, 0);
  const juice = featured.find((f) => menu.find((c) => c.id === f.categoryId)?.group === "juice-bar");
  const data: HomeData = {
    featured,
    tiles,
    groupCounts: { "juice-bar": count("juice-bar"), restaurant: count("restaurant") },
    juiceImage: juice?.image ?? tiles.find((t) => t.group === "juice-bar")?.image ?? "",
    acceptingOrders: settings.acceptingOrders,
  };
  return (
    <PublicShell overHero>
      <HomeExperience data={data} />
    </PublicShell>
  );
}
