import { describe, expect, it } from "vitest";
import { de } from "./de";
import { en } from "./en";
import { RIDE, STATIONS, TIMES, getJourney, noteFor } from "./journey";
import { CASES } from "./projects";

/** Paths of all texts, such as "ride.cases.touren.title". */
function paths(value: unknown, path = ""): string[] {
  if (value === null || typeof value !== "object") return [path];
  return Object.entries(value).flatMap(([key, entry]) =>
    paths(entry, path ? `${path}.${key}` : key),
  );
}

function texts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];
}

describe("journey", () => {
  it("leads from the factory to the table without going back in time", () => {
    const times = STATIONS.map((id) => TIMES[id]);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(STATIONS[0]).toBe("halle");
    expect(STATIONS.at(-1)).toBe("tisch");
    expect(TIMES.tisch).toBe(9 * 60);
  });

  it("passes every large project on the train", () => {
    expect([...RIDE].sort()).toEqual(CASES.map((project) => project.id).sort());
  });

  it("says the same in both languages", () => {
    expect(paths(getJourney("en"))).toEqual(paths(getJourney("de")));
  });

  it("uses no dashes as separators and leaves no text empty", () => {
    for (const locale of ["de", "en"] as const)
      for (const text of texts(getJourney(locale))) {
        expect(text.trim()).not.toBe("");
        expect(text).not.toMatch(/\s[–—-]\s/);
      }
  });

  it("keeps the names on the departure board short enough for its letters", () => {
    for (const locale of ["de", "en"] as const)
      for (const id of RIDE)
        expect(getJourney(locale).ride.cases[id].board.length).toBeLessThan(18);
  });

  it("gives the board a title that fits on its flaps", () => {
    for (const locale of ["de", "en"] as const)
      expect(getJourney(locale).board.flaps).toMatch(/^[a-z :]{1,23}$/i);
  });

  it("has a note for every skill that fits into a window", () => {
    for (const { skills, credentials } of [de, en]) {
      const all = skills.groups.flatMap((group) => [...group.items, ...(group.below?.items ?? [])]);
      const notes = all.map(noteFor);
      expect(new Set(notes).size).toBe(all.length);
      for (const note of notes)
        for (const line of note.split(/[\s\u00ad\u200b-]+/)) expect(line.length).toBeLessThan(11);
      for (const { short } of credentials.fields)
        expect(short.split(/\s+/).length).toBeLessThanOrEqual(3);
    }
  });
});
