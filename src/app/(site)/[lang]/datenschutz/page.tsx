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
    path: "/datenschutz",
    title: getDictionary(lang).legal.privacy.title,
    description: getDictionary(lang).legal.privacy.description,
  });
}

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const privacy = t.legal.privacy;
  return (
    <LegalPage
      t={t}
      locale={lang}
      path="/datenschutz"
      kicker={privacy.kicker}
      title={privacy.title}
    >
      <RichText blocks={privacy.blocks} headingLevel={2} />
    </LegalPage>
  );
}
