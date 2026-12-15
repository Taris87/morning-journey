import type { Metadata, Viewport } from "next";
import { getDictionary } from "@/content";
import type { Locale } from "./i18n";
import { SITE_URL, localizedAlternates } from "./site";

export function pageMetadata(
  locale: Locale,
  options: { path?: string; title?: string; description?: string; index?: boolean } = {},
): Metadata {
  const t = getDictionary(locale);
  const path = options.path ?? "";
  const title = options.title ? `${options.title} – Steven Cleveland` : t.meta.title;
  const description = options.description ?? t.meta.description;
  // Preview image for shared links (messengers, LinkedIn, mail). Rendered once at 1200x630.
  const image = {
    url: `/og/og-${locale}.jpg`,
    width: 1200,
    height: 630,
    alt: t.meta.title,
    type: "image/jpeg",
  };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: localizedAlternates(locale, path),
    robots:
      options.index === false ? { index: false, follow: false } : { index: true, follow: true },
    referrer: "no-referrer",
    openGraph: {
      type: "website",
      locale: t.meta.ogLocale,
      title,
      description,
      url: `/${locale}${path}`,
      siteName: "Steven Cleveland",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** Legal pages: light or dark, following the system. */
export const siteViewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe6" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f11" },
  ],
};

/** The application and the monitor route are always dark (page-level override of the layout). */
export const darkViewport: Viewport = { colorScheme: "dark", themeColor: "#0b0f11" };
