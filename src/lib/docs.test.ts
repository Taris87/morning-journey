import { describe, expect, it } from "vitest";
import { cvUrl, documentUrl } from "./docs";

const FILE = "Umschulungszeugnis-COMCAVE-2026.pdf";

describe("documentUrl", () => {
  it("returns null without a configured base URL", () => {
    expect(documentUrl(FILE, undefined)).toBeNull();
    expect(documentUrl(FILE, "")).toBeNull();
    expect(documentUrl(FILE, "   ")).toBeNull();
  });

  it("joins base URL and file name without double slashes", () => {
    expect(documentUrl(FILE, "https://docs.example.com/nachweise")).toBe(
      `https://docs.example.com/nachweise/${FILE}`,
    );
    expect(documentUrl(FILE, "https://docs.example.com/nachweise/")).toBe(
      `https://docs.example.com/nachweise/${FILE}`,
    );
  });

  it("rejects invalid or non-http base URLs", () => {
    expect(documentUrl(FILE, "not a url")).toBeNull();
    expect(documentUrl(FILE, "javascript:alert(1)")).toBeNull();
    expect(documentUrl(FILE, "ftp://example.com")).toBeNull();
  });

  it("only accepts plain PDF file names", () => {
    expect(documentUrl("../secret.pdf", "https://docs.example.com")).toBeNull();
    expect(documentUrl("file.txt", "https://docs.example.com")).toBeNull();
  });
});

describe("cvUrl", () => {
  const BASE = "https://docs.example.com/nachweise";

  it("stays empty until a file name is configured", () => {
    expect(cvUrl(undefined, BASE)).toBeNull();
    expect(cvUrl("", BASE)).toBeNull();
    expect(cvUrl("   ", BASE)).toBeNull();
  });

  it("needs the storage base URL as well", () => {
    expect(cvUrl("Lebenslauf.pdf", undefined)).toBeNull();
  });

  it("points to the PDF in the document storage", () => {
    expect(cvUrl(" Lebenslauf-Steven-Cleveland.pdf ", BASE)).toBe(
      `${BASE}/Lebenslauf-Steven-Cleveland.pdf`,
    );
  });

  it("only accepts plain PDF file names", () => {
    expect(cvUrl("../Lebenslauf.pdf", BASE)).toBeNull();
    expect(cvUrl("Lebenslauf.docx", BASE)).toBeNull();
  });
});
