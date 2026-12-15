import type { DocumentId } from "./types";

export interface CredentialDocument {
  id: DocumentId;
  /** File name in the external document storage (kept exactly as in the original set). */
  file: string;
  verifyUrl?: string;
}

export const DOCUMENTS: CredentialDocument[] = [
  { id: "umschulung", file: "Umschulungszeugnis-COMCAVE-2026.pdf" },
  { id: "notenspiegel", file: "Notenspiegel-COMCAVE-2026.pdf" },
  { id: "praxis", file: "Arbeitszeugnis-robotspaceship-2026.pdf" },
  { id: "triona", file: "Arbeitszeugnis-Triona-2024.pdf" },
  { id: "michelin", file: "Arbeitszeugnis-Michelin-2024.pdf" },
  { id: "sap", file: "Zertifikat-SAP-S4HANA-Foundation-Level-2025.pdf" },
  {
    id: "meta-js",
    file: "Zertifikat-Meta-Programming-with-JavaScript-2023.pdf",
    verifyUrl: "https://coursera.org/verify/DM527MW769W3",
  },
  {
    id: "meta-vc",
    file: "Zertifikat-Meta-Version-Control-2023.pdf",
    verifyUrl: "https://coursera.org/verify/GPQWZFMG3K8H",
  },
  {
    id: "meta-fe",
    file: "Zertifikat-Meta-Front-End-Development-2023.pdf",
    verifyUrl: "https://coursera.org/verify/N8SAS2D2YBW5",
  },
];
