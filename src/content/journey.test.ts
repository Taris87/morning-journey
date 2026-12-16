import { describe, expect, it } from "vitest";
import { RIDE, STATIONS, TIMES, getJourney } from "./journey";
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
});
