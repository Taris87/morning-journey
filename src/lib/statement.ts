export interface StatementWord {
  text: string;
  accent: boolean;
}

/** Splits the statement into words; words inside *asterisks* are highlighted. */
export function statementWords(text: string): StatementWord[] {
  const words: StatementWord[] = [];
  let accent = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let word = raw;
    if (word.startsWith("*")) {
      accent = true;
      word = word.slice(1);
    }
    const isAccent = accent;
    const close = word.indexOf("*");
    if (close >= 0) {
      word = word.slice(0, close) + word.slice(close + 1);
      accent = false;
    }
    words.push({ text: word, accent: isAccent });
  }
  return words;
}
