"use client";

import { useSyncExternalStore } from "react";
import { fill } from "@/lib/inline";
import { getPortal, subscribePortal } from "@/motion/portals";
import { useActiveWorld } from "./useActiveWorld";

/**
 * "Welt 2 von 5 · Anwenden" below the brand, and "Welt 2 → 3 · Anwenden → Bauen" while a portal
 * ride runs. Purely visual (the sections carry their own headings), so it is hidden from
 * assistive technology and announces nothing.
 */
export function WorldIndicator({
  format,
  transition,
  names,
}: {
  format: string;
  transition: string;
  names: string[];
}) {
  const world = useActiveWorld();
  const portal = useSyncExternalStore(subscribePortal, getPortal, () => null);
  const text = portal
    ? fill(transition, {
        from: portal.from,
        to: portal.to,
        fromName: names[portal.from - 1] ?? "",
        toName: names[portal.to - 1] ?? "",
      })
    : fill(format, { n: world, total: names.length, name: names[world - 1] ?? "" });
  return (
    <span className="world-ind" aria-hidden="true" data-portal={portal ? "" : undefined}>
      {text}
    </span>
  );
}
