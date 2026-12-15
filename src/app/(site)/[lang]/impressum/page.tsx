import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPage } from "@/components/LegalPage";
import { RichText } from "@/components/RichText";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, {
    path: "/impressum",
    title: getDictionary(lang).legal.imprint.title,
    description: getDictionary(lang).legal.imprint.description,
  });
}

export default async function ImprintPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const imprint = t.legal.imprint;
  return (
    <LegalPage t={t} locale={lang} path="/impressum" kicker={imprint.kicker} title={imprint.title}>
      <RichText blocks={imprint.blocks} headingLevel={2} />
    </LegalPage>
  );
}
