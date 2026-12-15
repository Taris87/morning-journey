import { CONTACT } from "@/content/contact";
import { PORTFOLIO_URL } from "@/content/projects";
import type { Dictionary } from "@/content/types";
import { cvUrl } from "@/lib/docs";
import { sectionNumber } from "@/lib/sections";
import { MaskedWords, type Variant } from "../ui";
import { flow } from "@/lib/inline";

export function Contact({
  t,
  cv,
  newTab,
  variant,
}: {
  t: Dictionary["contact"];
  cv: Dictionary["profile"]["cv"];
  newTab: string;
  variant: Variant;
}) {
  const cvHref = cvUrl();
  const [emailUser = "", emailHost = ""] = CONTACT.email.split("@");
  // Inside the monitor iframe, mail and phone handlers open in the top window.
  const top = variant === "monitor" ? "_top" : undefined;
  const external = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <section className="section" id="kontakt" aria-labelledby="kontakt-title">
      <div className="wrap">
        {/* A translucent panel: the photo of the fifth world shows through. */}
        <div className="contact" data-rv="" data-sc="view">
          <div>
            <span className="path" aria-hidden="true">
              {sectionNumber("kontakt")} <b>/ {t.path}</b>
            </span>
            <h2 className="h2" id="kontakt-title" tabIndex={-1}>
              <MaskedWords text={t.title} />
            </h2>
            <p>{flow(t.text)}</p>
          </div>
          <nav className="cgrid" aria-label={t.navAria}>
            <a className="wide" href={`mailto:${CONTACT.email}`} target={top}>
              <small>{t.labels.email}</small>
              {/* On narrow screens the address may only break in front of the @. */}
              <span>
                {emailUser}
                <wbr />@{emailHost}
              </span>
            </a>
            <a className="wide" href={CONTACT.phoneHref} target={top}>
              <small>{t.labels.phone}</small>
              <span>{CONTACT.phoneDisplay}</span>
            </a>
            <a href={CONTACT.github} {...external}>
              <small>{t.labels.github}</small>
              <span className="ext">{CONTACT.githubHandle}</span>
              <span className="sr-only"> {newTab}</span>
            </a>
            <a href={CONTACT.linkedin} {...external}>
              <small>{t.labels.linkedin}</small>
              <span className="ext">{t.linkedinValue}</span>
              <span className="sr-only"> {newTab}</span>
            </a>
            <a href={PORTFOLIO_URL} {...external}>
              <small>{t.labels.portfolio}</small>
              <span className="ext">{t.portfolioValue}</span>
              <span className="sr-only"> {newTab}</span>
            </a>
            {cvHref ? (
              <a href={cvHref} {...external}>
                <small>{t.labels.cv}</small>
                <span className="ext">{t.cvValue}</span>
                <span className="sr-only"> {newTab}</span>
              </a>
            ) : (
              <span
                className="tile is-disabled"
                aria-disabled="true"
                title={cv.unavailable}
                data-placeholder="cv-file"
              >
                <small>{t.labels.cv}</small>
                <span>{t.cvValue}</span>
              </span>
            )}
          </nav>
        </div>
      </div>
    </section>
  );
}
