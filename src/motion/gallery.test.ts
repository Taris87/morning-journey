import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  GALLERY_QUERY,
  galleryIndex,
  galleryScrollTop,
  getGalleryIndex,
  STACK_QUERY,
} from "./gallery";

const scrollCss = readFileSync(
  fileURLToPath(new URL("../styles/scroll.css", import.meta.url)),
  "utf8",
);

describe("horizontal project gallery", () => {
  it("uses the same condition in CSS and JavaScript", () => {
    expect(scrollCss).toContain(`@media ${GALLERY_QUERY} {`);
    expect(scrollCss).toContain(`@media ${STACK_QUERY} {`);
  });

  it("names the card in the middle for a progress through the track", () => {
    expect(galleryIndex(0, 7)).toBe(0);
    expect(galleryIndex(0.5, 7)).toBe(3);
    expect(galleryIndex(1, 7)).toBe(6);
    expect(galleryIndex(0.09, 7)).toBe(1);
    expect(galleryIndex(0.08, 7)).toBe(0);
    expect(galleryIndex(1.4, 7)).toBe(6);
    expect(galleryIndex(0.7, 1)).toBe(0);
    expect(galleryIndex(0.7, 0)).toBe(0);
  });

  it("finds the scroll position at which a card rests in the middle", () => {
    // Track of 100vh + 6 × 58vh at a viewport of 900 px: 3132 px of pinned distance.
    const height = 900 + 6 * 522;
    expect(galleryScrollTop(5000, height, 900, 0, 7)).toBe(5000);
    expect(galleryScrollTop(5000, height, 900, 3, 7)).toBe(5000 + 1566);
    expect(galleryScrollTop(5000, height, 900, 6, 7)).toBe(5000 + 3132);
    expect(galleryScrollTop(5000, 900, 900, 0, 1)).toBe(5000);
  });

  it("starts at the first card", () => {
    expect(getGalleryIndex()).toBe(0);
  });
});
