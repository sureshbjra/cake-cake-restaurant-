import type { Metadata } from "next";
import { LuckyDrawExperience } from "@/components/lucky-draw/lucky-draw-experience";

export const metadata: Metadata = {
  title: "Lucky Draw: Win a Car | Cake & Cake, Nithiravilai",
  description:
    "Bumper prize at Cake & Cake, Nithiravilai: bills over ₹3000 enter our lucky draw to win a car. Draw on 17 January 2027. Call 72005 45098.",
};

export default function LuckyDrawPage() {
  return <LuckyDrawExperience />;
}
