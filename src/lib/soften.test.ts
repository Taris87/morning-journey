import { expect, it } from "vitest";
import { soften } from "./soften";

it("adds invisible places for a line break to long words only", () => {
  const text = "Kundenbeziehungsmanagement und SQL";
  expect(soften(text)).toBe("Kunden\u00adbezie\u00adhungs\u00admanage\u00adment und SQL");
  expect(soften(text).replaceAll("\u00ad", "")).toBe(text);
  expect(soften("Docker")).toBe("Docker");
});
