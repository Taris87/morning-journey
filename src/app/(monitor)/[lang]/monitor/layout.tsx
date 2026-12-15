import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import "../../../globals.css";
import { fontClassName } from "@/lib/fonts";
import { LOCALES, isLocale } from "@/lib/i18n";
import { darkViewport } from "@/lib/metadata";
import { MONITOR } from "@/lib/monitor";

export const dynamicParams = false;
export const viewport = darkViewport;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const monitorGeometry = {
  "--monitor-header": `${MONITOR.header}px`,
  "--monitor-nav-left": `${MONITOR.nav.left}px`,
  "--monitor-nav-top": `${MONITOR.nav.top}px`,
  "--monitor-nav-width": `${MONITOR.nav.width}px`,
  "--monitor-nav-height": `${MONITOR.nav.height}px`,
  "--monitor-nav-columns": String(MONITOR.nav.columns),
} as CSSProperties;

/** Root layout of the monitor route: always dark, rendered inside the desk scene iframe. */
export default async function MonitorLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html
      lang={lang}
      className={fontClassName}
      data-theme="dark"
      data-variant="monitor"
      style={monitorGeometry}
    >
      <body>{children}</body>
    </html>
  );
}
