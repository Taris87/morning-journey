import type { StaticImageData } from "next/image";
import heroBackdrop from "@/assets/scenes/hero-backdrop.jpg";
import neonAnwenden from "@/assets/scenes/neon-anwenden.webp";
import neonBauen from "@/assets/scenes/neon-bauen.webp";
import neonBewerben from "@/assets/scenes/neon-bewerben.webp";
import neonJob from "@/assets/scenes/neon-job.webp";
import neonLernen from "@/assets/scenes/neon-lernen.webp";
import weltAnwenden from "@/assets/scenes/welt-anwenden.jpg";
import weltBauen from "@/assets/scenes/welt-bauen.jpg";
import weltBewerben from "@/assets/scenes/welt-bewerben.jpg";
import weltJob from "@/assets/scenes/welt-job.jpg";
import type { WorldId } from "@/lib/sections";

export interface WorldImage {
  world: WorldId;
  /** 2400 × 1350 */
  src: StaticImageData;
  /** Only the glowing green lines of the photo, shown above the haze on phones. */
  neon?: StaticImageData;
}

/**
 * Photo of every world, in the order of WORLDS; each world has its own. next/image serves
 * optimised copies of all of them.
 */
export const WORLD_IMAGES: readonly WorldImage[] = [
  { world: "lernen", src: heroBackdrop, neon: neonLernen },
  { world: "anwenden", src: weltAnwenden, neon: neonAnwenden },
  { world: "bauen", src: weltBauen, neon: neonBauen },
  { world: "bewerben", src: weltBewerben, neon: neonBewerben },
  { world: "job", src: weltJob, neon: neonJob },
];
