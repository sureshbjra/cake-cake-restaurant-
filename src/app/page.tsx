import fs from "node:fs";
import path from "node:path";
import { RossoExperience } from "@/components/rosso-experience";

export default function HomePage() {
  const imagesDir = path.join(process.cwd(), "public", "images");
  const hasHeroPhoto = fs.existsSync(path.join(imagesDir, "rosso-hero.jpg"));
  const hasPlatePhoto = fs.existsSync(path.join(imagesDir, "rosso-plate.jpg"));

  return (
    <RossoExperience
      hasHeroPhoto={hasHeroPhoto}
      hasPlatePhoto={hasPlatePhoto}
    />
  );
}
