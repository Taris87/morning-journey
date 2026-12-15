"use client";

/**
 * The page is pre-rendered at build time; the browser re-renders the year on hydration so the
 * copyright stays current without a rebuild.
 */
export function CurrentYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
