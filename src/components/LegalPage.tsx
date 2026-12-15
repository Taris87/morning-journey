import type { ReactNode } from "react";
import type { Dictionary } from "@/content/types";
import { otherLocale, type Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function LegalPage({
  t,
  locale,
  path,
  kicker,
  title,
  children,
}: {
  t: Dictionary;
  locale: Locale;
  path: string;
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  const other = otherLocale(locale);
  return (
    <>
      <Header
        text={t.ui}
        nav={t.nav}
        otherLocale={other}
        langHref={`/${other}${path}`}
        sectionHref={`/${locale}`}
        themeToggle
      />
      <main id="inhalt" tabIndex={-1} className="legal-page">
        <div className="wrap">
          <span className="path">{kicker}</span>
          <h1 className="h2">{title}</h1>
          <div>{children}</div>
        </div>
      </main>
      <Footer t={t.footer} locale={locale} />
    </>
  );
}
