/**
 * Section anchors of the application, in page order. The IDs are public deep links
 * (for example /en#projekte) and stay German in both languages. The order follows the five
 * worlds below; navigation numbers and the hit areas of the desk scene derive from it.
 */
export const SECTIONS = [
  "weg",
  "nachweise",
  "praxis",
  "projekte",
  "kenntnisse",
  "profil",
  "kontakt",
] as const;

export type SectionId = (typeof SECTIONS)[number];

/** Two-digit number of a section in navigation and section heads ("01" … "07"). */
export function sectionNumber(id: SectionId): string {
  return String(SECTIONS.indexOf(id) + 1).padStart(2, "0");
}

/** The five worlds the application leads through, in page order. */
export const WORLDS = ["lernen", "anwenden", "bauen", "bewerben", "job"] as const;

export type WorldId = (typeof WORLDS)[number];

/** Anchor of the hero, which opens the first world ahead of its sections. */
export const HERO_ID = "start";

/**
 * Sections of each world. The hero and the short statement open world 1, so its links point to
 * the hero; every other world starts with its first section.
 */
export const WORLD_SECTIONS: Record<WorldId, readonly SectionId[]> = {
  lernen: ["weg", "nachweise"],
  anwenden: ["praxis"],
  bauen: ["projekte", "kenntnisse"],
  bewerben: ["profil"],
  job: ["kontakt"],
};

/** Anchor of the first part of a world (target of the world bar). */
export function worldAnchor(world: WorldId): string {
  return world === WORLDS[0] ? HERO_ID : (WORLD_SECTIONS[world][0] ?? HERO_ID);
}
