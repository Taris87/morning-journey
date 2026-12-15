import Image from "next/image";
import { WORLD_IMAGES } from "@/content/worlds";
import type { Variant } from "./ui";

// The 16:9 photos cover the viewport: on narrower screens their width follows the height.
const COVER_SIZES = "(max-aspect-ratio: 16/9) 178vh, 100vw";

/**
 * Fixed stage behind the application: one layered room per world. Each world has its photo, a
 * second copy masked to the lower half (the floor, which moves faster during a portal ride) and
 * a haze layer; on phones the glowing lines of the photo lie above the haze once more, so they
 * keep their neon green while the room around them stays dark (worlds.css); a common veil keeps text on top readable. <html data-world> (motion/worlds.ts)
 * picks the visible world, <html data-world-near> renders the worlds close to the viewport, so
 * their photos load on approach; only the first world of the page itself loads with priority (and
 * is preloaded). The monitor of the desk scene is a second copy in a frame: there the first world
 * loads like the others, so no preload waits unused while the frame reuses the copy the page has
 * already loaded. During a portal ride (motion/portals.ts) the stage shows the old world and the
 * next one in a growing window, framed by the rim of light. Purely decorative.
 */
export function WorldStage({ variant }: { variant: Variant }) {
  return (
    <div className="world-stage" aria-hidden="true">
      {WORLD_IMAGES.map((image, index) => {
        // Both copies share src and sizes, so the browser fetches the photo once.
        const props = {
          src: image.src,
          fill: true,
          sizes: COVER_SIZES,
          ...(typeof image.src === "string" ? {} : { placeholder: "blur" as const }),
          ...(index === 0 && variant === "site"
            ? { loading: "eager" as const, fetchPriority: "high" as const }
            : {}),
        };
        return (
          <div className="world-scene" data-world-scene={index + 1} key={image.world}>
            <Image className="world-img" alt="" {...props} />
            <Image className="world-depth" alt="" {...props} />
            <span className="world-haze" />
            {image.neon ? (
              <Image className="world-neon" src={image.neon} alt="" fill sizes={COVER_SIZES} />
            ) : null}
          </div>
        );
      })}
      <span className="world-rim" />
      <span className="world-veil" />
    </div>
  );
}
