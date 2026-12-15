import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Application } from "@/components/Application";
import { MonitorBridge } from "@/components/MonitorBridge";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  // Same title as the start page; the canonical URL points to /{lang} and the route is not indexed.
  return { ...pageMetadata(lang, { index: false }), alternates: { canonical: `/${lang}` } };
}

export default async function MonitorPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <Application t={getDictionary(lang)} locale={lang} variant="monitor" />
      <MonitorBridge />
    </>
  );
}
