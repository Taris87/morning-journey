/** Places at which long German words may break in narrow columns, whatever the browser knows. */
const BREAKS = [
  "Betriebs|wirt|schafts|lehre",
  "Qualitäts|manage|ment",
  "Kunden|bezie|hungs|manage|ment",
  "Leistungs|erbringung",
  "Kommuni|kations|technik",
  "System|technik",
  "Program|mierung",
  "Fach|spezifisches",
  "Fach|richtungs|über|greifendes",
  "objekt|orientierte",
  "Objekt|orientierung",
  "Versions|verwaltung",
  "Fehler|behandlung",
  "Schnitt|stellen",
  "Orches|trierung",
  "Verar|beitung",
  "Vali|dierung",
];

/** Adds soft hyphens to the long words of a text. They only show where a line breaks. */
export function soften(text: string): string {
  return BREAKS.reduce(
    (all, word) => all.replaceAll(word.replaceAll("|", ""), word.replaceAll("|", "\u00ad")),
    text,
  );
}
