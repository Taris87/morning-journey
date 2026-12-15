import Link from "next/link";
import type { Dictionary } from "@/content/types";
import type { Locale } from "@/lib/i18n";
import { CurrentYear } from "./CurrentYear";
import type { Variant } from "./ui";

export function Footer({
  t,
  locale,
  variant = "site",
}: {
  t: Dictionary["footer"];
  locale: Locale;
  variant?: Variant;
}) {
  const links = [
    { href: `/${locale}/datenschutz`, label: t.privacy },
    { href: `/${locale}/impressum`, label: t.imprint },
  ];
  return (
    <footer className="foot">
      <div className="wrap">
        <span>
          © <CurrentYear /> Steven Cleveland
        </span>
        <nav aria-label={t.legalNav}>
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                {/* Inside the monitor iframe the legal pages open as a full page. */}
                {variant === "monitor" ? (
                  <a href={link.href} target="_top">
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href}>{link.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
