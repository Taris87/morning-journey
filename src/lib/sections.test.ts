import { describe, expect, it } from "vitest";
import { MONITOR, MONITOR_SECTIONS } from "./monitor";
import { HERO_ID, SECTIONS, WORLDS, WORLD_SECTIONS, sectionNumber, worldAnchor } from "./sections";

describe("sections and worlds", () => {
  it("lists the seven sections in the order of the five worlds", () => {
    expect(SECTIONS).toEqual([
      "weg",
      "nachweise",
      "praxis",
      "projekte",
      "kenntnisse",
      "profil",
      "kontakt",
    ]);
    expect(WORLDS.flatMap((world) => WORLD_SECTIONS[world])).toEqual([...SECTIONS]);
  });

  it("keeps the monitor hit areas in step with the navigation", () => {
    expect(MONITOR_SECTIONS).toEqual(SECTIONS);
    expect(MONITOR.nav.columns).toBe(SECTIONS.length);
  });

  it("numbers the sections by their position", () => {
    expect(SECTIONS.map(sectionNumber)).toEqual(["01", "02", "03", "04", "05", "06", "07"]);
    expect(sectionNumber("praxis")).toBe("03");
  });

  it("links every world to its first part", () => {
    expect(WORLDS.map(worldAnchor)).toEqual([HERO_ID, "praxis", "projekte", "profil", "kontakt"]);
  });
});
