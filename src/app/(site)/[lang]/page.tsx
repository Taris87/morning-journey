import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Application } from "@/components/Application";
import { MonitorScene } from "@/components/MonitorScene";
import { ShowcaseProvider } from "@/components/ShowcaseProvider";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";
import { darkViewport, pageMetadata } from "@/lib/metadata";
import { SHOWCASE_BOOT_SCRIPT } from "@/lib/showcase-boot";

type Props = { params: Promise<{ lang: string }> };

// The application is always dark; the layout's light/dark viewport stays for the legal pages.
export const viewport = darkViewport;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang);
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <ShowcaseProvider>
      <script dangerouslySetInnerHTML={{ __html: SHOWCASE_BOOT_SCRIPT }} />
      <MonitorScene locale={lang} text={t.scene} navLabels={t.nav} />
      <div className="app-shell force-dark">
        <Application t={t} locale={lang} variant="site" />
      </div>
    </ShowcaseProvider>
  );
}
