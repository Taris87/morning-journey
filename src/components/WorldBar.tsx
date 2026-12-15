"use client";

import Image from "next/image";
import type { Dictionary } from "@/content/types";
import { WORLD_IMAGES } from "@/content/worlds";
import { WORLDS, worldAnchor } from "@/lib/sections";
import { useActiveWorld } from "./useActiveWorld";

// Five columns inside the 1280 px wrap from 600 px on, a scrolling strip on phones.
const THUMB_SIZES = "(min-width: 1344px) 246px, (min-width: 600px) 19vw, 62vw";

/**
 * The five worlds at the bottom of the first world: photo and "01 Lernen" for each, linked to
 * the first part of the world. The current world is marked with aria-current.
 */
export function WorldBar({ t }: { t: Dictionary["worlds"] }) {
  const current = useActiveWorld();
  return (
    <nav className="world-bar" aria-label={t.barAria}>
      <ol>
        {WORLDS.map((world, index) => {
          const number = index + 1;
          const image = WORLD_IMAGES[index];
          return (
            <li key={world}>
              <a
                href={`#${worldAnchor(world)}`}
                data-world-link={number}
                aria-current={current === number ? "step" : undefined}
              >
                <span className="world-bar-photo">
                  {image ? <Image src={image.src} alt="" fill sizes={THUMB_SIZES} /> : null}
                </span>
                <span className="world-bar-label">
                  <b>{String(number).padStart(2, "0")}</b> {t.items[index]?.name}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
