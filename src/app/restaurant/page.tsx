import type { Metadata } from "next";
import { RestaurantExperience } from "@/components/feast/restaurant-experience";

export const metadata: Metadata = {
  title: "Biryani & Mandi | Cake & Cake, Nithiravilai",
  description:
    "Kolunthiya Biryani, Chicken Dum Biryani and mandi at Cake & Cake, opposite Pius Hospital, Nithiravilai. Call 72005 45098 to order.",
};

export default function RestaurantPage() {
  return <RestaurantExperience />;
}
