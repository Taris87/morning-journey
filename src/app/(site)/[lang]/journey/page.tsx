import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { Journey } from "@/components/journey/Journey";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import "@/styles/journey.css";
import "@/styles/journey-motion.css";

type Props = { params: Promise<{ lang: string }> };

const archivo = localFont({
  src: "../../../../fonts/archivo-latin-wdth-normal.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#0a1018" };

// The new version next to the live application; it stays out of search engines until it replaces it.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, { path: "/journey", index: false });
}

export default async function JourneyPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <div className={archivo.variable}>
      <Journey t={getDictionary(lang)} locale={lang} />
    </div>
  );
}
