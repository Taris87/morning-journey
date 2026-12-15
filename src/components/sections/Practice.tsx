import type { CSSProperties } from "react";
import { DOCUMENTS } from "@/content/documents";
import { PORTFOLIO_URL } from "@/content/projects";
import type { Dictionary } from "@/content/types";
import { documentUrl } from "@/lib/docs";
import { fill, flow } from "@/lib/inline";
import { sectionNumber } from "@/lib/sections";
import { ExternalLink, SectionHead } from "../ui";

export function Practice({
  t,
  newTab,
  documents,
  unavailable,
}: {
  t: Dictionary["practice"];
  newTab: string;
  /** Titles of the credential documents, for the link labels of the reference quotes. */
  documents: Dictionary["credentials"]["documents"];
  unavailable: string;
}) {
  return (
    <section className="section" id="praxis" aria-labelledby="praxis-title">
      <div className="wrap">
        <SectionHead
          number={sectionNumber("praxis")}
          path={t.path}
          title={t.title}
          titleId="praxis-title"
          intro={t.intro}
        />
        <div className="mods">
          {t.modules.map((module, index) => (
            <article
              className="mod"
              key={module.title}
              data-rv=""
              style={{ "--i": index % 2 } as CSSProperties}
            >
              <div className="tab" aria-hidden="true">
                <span>
                  <b>{String(index + 1).padStart(2, "0")}</b> · {module.tab}
                </span>
                <span>{module.tool}</span>
              </div>
              <div className="in">
                <h3>{flow(module.title)}</h3>
                <p>{flow(module.text)}</p>
                <ul className="stack">
                  {module.chips.map((chip) => (
                    <li key={chip}>{chip}</li>
                  ))}
                </ul>
                {module.link ? (
                  <div className="links">
                    <ExternalLink href={PORTFOLIO_URL} newTab={newTab}>
                      {module.link}
                    </ExternalLink>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        <div className="voices">
          <h3 className="voices-head">{t.voices.head}</h3>
          <div className="voices-grid">
            {t.voices.items.map((item, index) => {
              const file = DOCUMENTS.find((entry) => entry.id === item.doc)?.file;
              const url = file ? documentUrl(file) : null;
              return (
                <figure
                  className="voice"
                  key={item.quote}
                  data-rv=""
                  style={{ "--i": index } as CSSProperties}
                >
                  <blockquote>
                    <p>{flow(item.quote)}</p>
                  </blockquote>
                  <figcaption>
                    <span>{flow(item.source)}</span>
                    {url ? (
                      <a
                        className="ext"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={fill(t.voices.linkAria, { doc: documents[item.doc].title })}
                      >
                        {t.voices.link}
                      </a>
                    ) : (
                      <span
                        className="is-disabled ext"
                        aria-disabled="true"
                        title={unavailable}
                        data-placeholder="docs-base-url"
                      >
                        {t.voices.link}
                      </span>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <p className="voices-note">{t.voices.note}</p>
        </div>
      </div>
    </section>
  );
}
