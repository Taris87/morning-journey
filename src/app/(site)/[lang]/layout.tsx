import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../../globals.css";
import { fontClassName } from "@/lib/fonts";
import { LOCALES, isLocale } from "@/lib/i18n";
import { siteViewport } from "@/lib/metadata";

export const dynamicParams = false;
export const viewport = siteViewport;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    // data-mode and data-theme are set on the client (boot script, theme toggle).
    <html lang={lang} className={fontClassName} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
