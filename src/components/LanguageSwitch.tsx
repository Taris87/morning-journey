"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/** Link to the same page in the other language; keeps the current section anchor. */
export function LanguageSwitch({
  href,
  label,
  ariaLabel,
  hrefLang,
}: {
  href: string;
  label: string;
  ariaLabel: string;
  hrefLang: string;
}) {
  const router = useRouter();
  return (
    <Link
      className="ibtn"
      href={href}
      hrefLang={hrefLang}
      lang={hrefLang}
      title={ariaLabel}
      onClick={(event) => {
        const hash = window.location.hash;
        if (!hash || hash === "#inhalt" || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        router.push(href + hash);
      }}
    >
      {label}
      {/* The accessible name starts with the visible label (WCAG 2.5.3). */}
      <span className="sr-only"> – {ariaLabel}</span>
    </Link>
  );
}
