"use client";

import { useSyncExternalStore } from "react";
import { FIRST_WORLD, getWorld, subscribeWorld } from "@/motion/worlds";

/** The world (1 to 5) that holds the middle of the viewport; the first one before hydration. */
export function useActiveWorld(): number {
  return useSyncExternalStore(subscribeWorld, getWorld, () => FIRST_WORLD);
}
