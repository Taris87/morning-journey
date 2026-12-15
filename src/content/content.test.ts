import { describe, expect, it } from "vitest";
import { de } from "./de";
import { en } from "./en";
import { DOCUMENTS } from "./documents";
import { CASES, MINIS } from "./projects";
import { WORLD_IMAGES } from "./worlds";
import { WORLDS } from "@/lib/sections";

/** Structural fingerprint: object keys and array lengths, without the text itself. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, shape((value as Record<string, unknown>)[key])]),
    );
  }
  return typeof value;
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(strings);
  return [];
}

describe("dictionaries", () => {
  it("German and English have the same structure and the same number of entries", () => {
    expect(shape(en)).toEqual(shape(de));
  });

  it("contain no empty strings", () => {
    for (const dictionary of [de, en]) {
      expect(strings(dictionary).filter((text) => text.trim() === "")).toEqual([]);
    }
  });

  it("mark the same learning fields as top grades in both languages", () => {
    expect(en.credentials.fields.map((field) => field.top)).toEqual(
      de.credentials.fields.map((field) => field.top),
    );
    expect(de.credentials.fields.filter((field) => field.top)).toHaveLength(6);
    expect(de.credentials.fields).toHaveLength(12);
  });

  it("list the career newest first by start date, with the placement above the retraining", () => {
    const starts = de.career.items.map((item) => {
      const [month, year] = item.period.slice(0, 7).split("/").map(Number);
      return (year ?? 0) * 12 + (month ?? 0);
    });
    expect([...starts].sort((a, b) => b - a)).toEqual(starts);
    expect(de.career.items.map((item) => item.id).slice(0, 2)).toEqual([
      "praxisphase",
      "umschulung",
    ]);
    expect(de.career.items[0]?.branch).toBe(true);
    expect(en.career.items.map((item) => item.id)).toEqual(de.career.items.map((item) => item.id));
  });

  it("has a text entry for every project and every document", () => {
    for (const dictionary of [de, en]) {
      for (const project of CASES) expect(dictionary.projects.cases[project.id]).toBeDefined();
      for (const mini of MINIS) expect(dictionary.projects.minis[mini.id]).toBeDefined();
      for (const doc of DOCUMENTS) expect(dictionary.credentials.documents[doc.id]).toBeDefined();
    }
    expect(DOCUMENTS).toHaveLength(9);
  });

  it("quotes only employment references that are listed as documents, the same in both languages", () => {
    const ids = DOCUMENTS.map((doc) => doc.id);
    for (const dictionary of [de, en]) {
      for (const voice of dictionary.practice.voices.items) expect(ids).toContain(voice.doc);
    }
    expect(en.practice.voices.items.map((voice) => voice.doc)).toEqual(
      de.practice.voices.items.map((voice) => voice.doc),
    );
    expect(de.practice.voices.items).toHaveLength(3);
  });

  it("names the four key facts in the profile and starts link labels with their visible text", () => {
    for (const dictionary of [de, en]) {
      expect(dictionary.profile.facts.items).toHaveLength(4);
      expect(dictionary.practice.voices.linkAria.startsWith(dictionary.practice.voices.link)).toBe(
        true,
      );
      expect(dictionary.practice.voices.linkAria).toContain("{doc}");
    }
  });

  it("names the five worlds in their order, with a complete indicator format", () => {
    for (const dictionary of [de, en]) {
      expect(dictionary.worlds.items.map((item) => item.id)).toEqual([...WORLDS]);
      for (const key of ["{n}", "{total}", "{name}"]) {
        expect(dictionary.worlds.indicator).toContain(key);
      }
    }
    expect(de.worlds.items.map((item) => item.name)).toEqual([
      "Lernen",
      "Anwenden",
      "Bauen",
      "Bewerben",
      "Job",
    ]);
    expect(WORLD_IMAGES.map((image) => image.world)).toEqual([...WORLDS]);
    // Every world has a photo of its own.
    const photos = WORLD_IMAGES.map((image) => JSON.stringify(image.src));
    expect(photos.every(Boolean)).toBe(true);
    expect(new Set(photos).size).toBe(WORLDS.length);
  });

  it("lists the seven case studies in their order, each with a picture", () => {
    expect(CASES.map((project) => project.id)).toEqual([
      "live-ticker",
      "touren",
      "agenten",
      "casecobra",
      "blockhaus",
      "vital",
      "bewerbung",
    ]);
    for (const project of CASES) {
      expect(project.image, project.id).toBeTruthy();
    }
    // Private repositories and this application: no links.
    for (const id of ["agenten", "bewerbung"]) {
      const project = CASES.find((entry) => entry.id === id);
      expect(project?.demo ?? project?.code, id).toBeUndefined();
    }
    // Public showcase of the live ticker; the tours run locally only, so they have code but no demo.
    const ticker = CASES.find((entry) => entry.id === "live-ticker");
    expect(ticker?.panel).toBe("log");
    expect(ticker?.demo).toBe("https://taris87.github.io/n8n-live-ticker-dataflow/");
    expect(ticker?.code).toBe("https://github.com/Taris87/n8n-live-ticker-dataflow");
    const tours = CASES.find((entry) => entry.id === "touren");
    // Maps made from OpenStreetMap data name their source on the picture.
    expect(tours?.credit).toContain("OpenStreetMap");
    const agents = CASES.find((entry) => entry.id === "agenten");
    expect(agents?.illustration).toBe(true);
    expect(agents?.panel).toBe("flow");
    expect(tours?.demo).toBeUndefined();
    expect(tours?.code).toBe("https://github.com/Taris87/dispo-assistent");
    for (const dictionary of [de, en]) {
      expect(dictionary.projects.agentFlow.steps).toHaveLength(6);
      for (const project of CASES) {
        const text = dictionary.projects.cases[project.id];
        // The number comes from the order, not from the text.
        expect(text.cid).not.toMatch(/\d/);
        expect(text.imageAlt.length, project.id).toBeGreaterThan(20);
      }
    }
  });

  it("adds the showcase to the live ticker and planning and status to the tours, in both languages", () => {
    const terms = (dictionary: typeof de, id: "live-ticker" | "touren") =>
      dictionary.projects.cases[id].definitions.map((definition) => definition.term);
    expect(terms(de, "live-ticker")).toEqual(["Rolle", "Aufgabe", "Ablauf", "Einblick"]);
    expect(terms(en, "live-ticker")).toEqual(["Role", "Task", "Process", "Showcase"]);
    expect(terms(de, "touren")).toEqual([
      "Rolle",
      "Aufgabe",
      "Ablauf",
      "Planung",
      "Grundsatz",
      "Qualität",
      "Stand",
    ]);
    expect(terms(en, "touren")).toEqual([
      "Role",
      "Task",
      "Process",
      "Planning",
      "Principle",
      "Quality",
      "Status",
    ]);
    for (const dictionary of [de, en]) {
      const stack = dictionary.projects.cases.touren.stack;
      expect(stack.indexOf("MapLibre GL JS")).toBe(stack.indexOf("GraphHopper") + 1);
    }
  });

  it("keeps languages apart from systems and office software", () => {
    for (const [dictionary, systems, languages] of [
      [de, "// systeme + office", "// sprachen"],
      [en, "// systems + office", "// languages"],
    ] as const) {
      const card = dictionary.skills.groups.at(-1)!;
      expect(card.head).toBe(systems);
      expect(card.items).toEqual(["Linux", "SAP S/4HANA", "MS Office"]);
      expect(card.below?.head).toBe(languages);
      expect(card.below?.items).toHaveLength(2);
    }
  });

  it("lists agentic coding first among the AI skills", () => {
    expect(de.skills.groups.find((group) => group.head.includes("ai engineering"))?.items[0]).toBe(
      "Agentic Coding",
    );
    expect(en.skills.groups.find((group) => group.head.includes("ai engineering"))?.items[0]).toBe(
      "Agentic coding",
    );
  });

  it("contain no placeholder markers", () => {
    for (const dictionary of [de, en]) {
      expect(strings(dictionary).filter((text) => text.includes("[[PLATZHALTER"))).toEqual([]);
    }
  });

  it("shows the stack in three layers from interface to data, with the same tools in both languages", () => {
    for (const dictionary of [de, en]) {
      expect(dictionary.skills.layers.items.map((layer) => layer.id)).toEqual([
        "ui",
        "logic",
        "data",
      ]);
    }
    expect(en.skills.layers.items.map((layer) => layer.tools)).toEqual(
      de.skills.layers.items.map((layer) => layer.tools),
    );
    // Every new tool also appears in the full lists.
    const listed = de.skills.groups.flatMap((group) => group.items);
    for (const tool of ["Python", "FastAPI", "PostGIS", "Vitest", "Playwright"]) {
      expect(listed).toContain(tool);
    }
  });

  it("files MyPortfolio under learning projects", () => {
    expect(MINIS.find((mini) => mini.id === "myportfolio")?.category).toBe("lern");
  });

  it("uses https for every external project and verification link", () => {
    const links = [
      ...CASES.flatMap((project) => [project.demo, project.code]),
      ...MINIS.flatMap((mini) => [mini.open, mini.demo, mini.code]),
      ...DOCUMENTS.map((doc) => doc.verifyUrl),
    ].filter((link): link is string => Boolean(link));
    for (const link of links) expect(link).toMatch(/^https:\/\//);
  });
});
