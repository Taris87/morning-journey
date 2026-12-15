import type { Locale } from "@/lib/i18n";
import { de } from "./de";
import { en } from "./en";
import type { Dictionary } from "./types";

const dictionaries: Record<Locale, Dictionary> = { de, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
