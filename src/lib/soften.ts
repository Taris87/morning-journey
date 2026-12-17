/** Places at which long German words may break in narrow columns, whatever the browser knows. */
const BREAKS = [
  "Betriebs|wirtschafts|lehre",
  "Qualitäts|management",
  "Kunden|beziehungs|management",
  "Leistungs|erbringung",
  "Kommunikations|technik",
  "System|technik",
  "Program|mierung",
  "Fach|spezifisches",
  "Fach|richtungs|übergreifendes",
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
