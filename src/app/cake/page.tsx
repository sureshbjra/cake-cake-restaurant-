import type { Metadata } from "next";
import { CakeExperience } from "@/components/feast/cake-experience";

export const metadata: Metadata = {
  title: "Cakes & Desserts | Cake & Cake, Nithiravilai",
  description:
    "Cakes, shakes, scoops and falooda at Cake & Cake, opposite Pius Hospital, Nithiravilai. Call 72005 45098 to order your birthday cake.",
};

export default function CakePage() {
  return <CakeExperience />;
}
