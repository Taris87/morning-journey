"use client";

import { useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import type { Dictionary, ProjectCategory } from "@/content/types";
import { matchesFilter } from "@/lib/filter";
import { fill } from "@/lib/inline";
import {
  GALLERY_QUERY,
  getGalleryIndex,
  STACK_QUERY,
  subscribeGalleryIndex,
} from "@/motion/gallery";
import { useProjectFilter } from "./ProjectFilter";

/**
 * Card stack on phones: a tap anywhere on a card opens its details, like the button on the card
 * (which stays the way for keyboards and screen readers).
 */
function openDetails(event: MouseEvent<HTMLElement>) {
  if (!(event.target instanceof Element) || !window.matchMedia(STACK_QUERY).matches) return;
  if (event.target.closest("a, button, dialog")) return;
  // Marking text on the card (mouse or pen) is not a tap.
  if (window.getSelection()?.isCollapsed === false) return;
  event.target.closest("article.case")?.querySelector<HTMLButtonElement>(".details")?.click();
}

/**
 * Track of the case studies. On wide, tall desktop windows (GALLERY_QUERY) it is a pinned track
 * whose scroll progress moves the cards sideways (scroll.css): the card in the middle is large,
 * its neighbours tilt away and dim. The track is one viewport plus a step per shown card, so its
 * height follows the filter and belongs to the first layout. While the track is pinned, a compact
 * copy of the section title stays above the cards (the heading itself has scrolled away). Title
 * copy, hint and progress are visual; a short help for screen readers exists only while the
 * gallery is active. On phones and small tablets the cards pile up while scrolling (STACK_QUERY).
 * Everywhere else the cases keep their vertical layout and these parts are not rendered visibly.
 */
export function CaseGallery({
  categories,
  title,
  t,
  children,
}: {
  categories: readonly ProjectCategory[];
  /** Title of the projects section, repeated compactly while the gallery is pinned. */
  title: string;
  t: Dictionary["projects"]["gallery"];
  children: ReactNode;
}) {
  const filter = useProjectFilter();
  const total = categories.filter((category) => matchesFilter(filter, category)).length;
  const index = useSyncExternalStore(subscribeGalleryIndex, getGalleryIndex, () => 0);
  const shown = Math.min(index, Math.max(0, total - 1)) + 1;
  return (
    <div
      className="gallery"
      data-gallery=""
      data-sc="pin"
      data-sc-media={GALLERY_QUERY}
      data-cards={total}
      hidden={total === 0}
      style={{ "--n": Math.max(1, total) } as CSSProperties}
    >
      <div className="gallery-stage">
        <div className="gallery-head">
          <p className="gallery-title" aria-hidden="true">
            {title}
          </p>
          <p className="gallery-hint mono" aria-hidden="true">
            {t.hint}
            <span className="arr" />
          </p>
        </div>
        <p className="gallery-sr sr-only">{t.srHint}</p>
        <div className="gallery-rail" onClick={openDetails}>
          {children}
        </div>
        <p className="gallery-progress mono" aria-hidden="true">
          <span>{fill(t.progress, { n: shown, total })}</span>
          <span className="gallery-meter">
            <i />
          </span>
        </p>
      </div>
    </div>
  );
}
