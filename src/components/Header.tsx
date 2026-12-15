"use client";

import { useEffect, useRef, useState } from "react";
import { useHeaderAutoHide } from "@/motion/header";
import { SECTIONS, type SectionId } from "@/lib/sections";
import { LanguageSwitch } from "./LanguageSwitch";
import { MonitorButton } from "./MonitorButton";
import { ThemeToggle } from "./ThemeToggle";
import { WorldIndicator } from "./WorldIndicator";

export interface HeaderText {
  skip: string;
  mainNav: string;
  brandAria: string;
  langSwitch: string;
  langSwitchAria: string;
  themeToDark: string;
  themeToLight: string;
  monitorFull: string;
  monitorShort: string;
  monitorAria: string;
}

function useActiveSection(enabled: boolean): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    if (!enabled || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // Back in the hero: no navigation entry is current.
          setActive(entry.target.id === "start" ? null : (entry.target.id as SectionId));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ["start", ...SECTIONS]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

function useScrolled(): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return scrolled;
}

/**
 * Sticky header. `variant="monitor"` renders the fixed monitor layout without tools (geometry
 * from MONITOR); `sectionHref` prefixes section anchors on sub-pages (for example "/de").
 * The application is always dark, so only the legal pages ask for the theme toggle.
 */
export function Header({
  text,
  nav,
  otherLocale,
  langHref,
  sectionHref = "",
  variant = "site",
  themeToggle = false,
  worlds,
}: {
  text: HeaderText;
  nav: Record<SectionId, string>;
  otherLocale: string;
  langHref: string;
  sectionHref?: string;
  variant?: "site" | "monitor";
  themeToggle?: boolean;
  /** Indicator of the current world (application only). */
  worlds?: { format: string; transition: string; names: string[] };
}) {
  const active = useActiveSection(sectionHref === "");
  const scrolled = useScrolled();
  const ref = useRef<HTMLElement>(null);
  // The monitor header never gives way: the hit areas of the desk scene lie on top of it.
  const hidden = useHeaderAutoHide(variant === "site", ref);
  const classes = ["topbar", scrolled ? "is-scrolled" : "", hidden ? "is-hidden" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={classes} ref={ref}>
      {/* Inside the banner landmark, so every piece of content belongs to a landmark. */}
      <a className="skip" href="#inhalt">
        {text.skip}
      </a>
      <div className="wrap">
        <div className={worlds ? "ident has-world" : "ident"}>
          <a className="brand" href={`${sectionHref}#start`} aria-label={text.brandAria}>
            <i aria-hidden="true" />
            steven.cleveland
          </a>
          {worlds ? (
            <WorldIndicator
              format={worlds.format}
              transition={worlds.transition}
              names={worlds.names}
            />
          ) : null}
        </div>
        <nav className="mainnav" aria-label={text.mainNav}>
          <ul>
            {SECTIONS.map((id, index) => (
              <li key={id}>
                <a
                  href={`${sectionHref}#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  data-section={id}
                >
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {variant === "site" ? (
          <div className="tools">
            <MonitorButton
              full={text.monitorFull}
              short={text.monitorShort}
              ariaLabel={text.monitorAria}
            />
            <LanguageSwitch
              href={langHref}
              label={text.langSwitch}
              ariaLabel={text.langSwitchAria}
              hrefLang={otherLocale}
            />
            {themeToggle ? (
              <ThemeToggle toDark={text.themeToDark} toLight={text.themeToLight} />
            ) : null}
          </div>
        ) : null}
      </div>
      {/* Reading progress through the whole page (scroll.css). */}
      <span className="read-progress" aria-hidden="true" data-sc="page">
        <i />
      </span>
    </header>
  );
}
