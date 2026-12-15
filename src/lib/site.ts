import type { Locale } from "./i18n";

/** Public origin used for canonical URLs, hreflang and the sitemap. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/+$/,
  "",
);

export function localizedAlternates(locale: Locale, path = "") {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      de: `/de${path}`,
      en: `/en${path}`,
      "x-default": `/de${path}`,
    },
  };
}
