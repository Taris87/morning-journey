import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontClassName } from "@/lib/fonts";

// Unmatched URLs have no language segment, so this page is bilingual and links to both versions.
export const metadata: Metadata = {
  title: "Seite nicht gefunden · Page not found – Steven Cleveland",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="de" className={fontClassName}>
      <body>
        <main id="inhalt" className="legal-page not-found">
          <div className="wrap">
            <span className="path">404</span>
            <h1 className="h2">Seite nicht gefunden</h1>
            <p>Diese Adresse gibt es nicht (mehr). Weiter geht es auf der Startseite.</p>
            <p lang="en">This page does not exist. Continue on the home page.</p>
            <p className="not-found-actions">
              <Link className="btn primary" href="/de">
                Zur Startseite
              </Link>
              <Link className="btn" href="/en" lang="en">
                Go to the English version
              </Link>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
