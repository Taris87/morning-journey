import type { CSSProperties } from "react";
import type { Dictionary } from "@/content/types";
import { cvUrl } from "@/lib/docs";
import { sectionNumber } from "@/lib/sections";
import { DialogButton } from "../DialogButton";
import { RichText } from "../RichText";
import { ExternalLink, SectionHead } from "../ui";
import { flow } from "@/lib/inline";

export function Profile({
  t,
  close,
  newTab,
}: {
  t: Dictionary["profile"];
  close: string;
  newTab: string;
}) {
  const cv = cvUrl();
  return (
    <section className="section" id="profil" aria-labelledby="profil-title">
      <div className="wrap">
        <SectionHead
          number={sectionNumber("profil")}
          path={t.path}
          title={t.title}
          titleId="profil-title"
          intro={t.intro}
        />
        {/* Key facts for recruiters and the CV: the application at a glance. */}
        <div className="apply" data-rv="">
          <dl className="facts" aria-label={t.facts.aria}>
            {t.facts.items.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{flow(item.value)}</dd>
              </div>
            ))}
          </dl>
          {cv ? (
            <ExternalLink href={cv} newTab={newTab} className="btn quiet">
              {t.cv.label}
            </ExternalLink>
          ) : (
            <span
              className="btn quiet is-disabled"
              aria-disabled="true"
              title={t.cv.unavailable}
              data-placeholder="cv-file"
            >
              {t.cv.label}
            </span>
          )}
        </div>
        <div className="metrics">
          {t.metrics.map((metric, index) => (
            <div
              className="metric"
              key={metric.label}
              data-rv=""
              style={{ "--i": index } as CSSProperties}
            >
              <small>{metric.label}</small>
              <b className="value">
                <span className="sr-only">{metric.value}</span>
                {/* Only this copy counts up; the hidden twin reserves the final width. */}
                <span className="count" aria-hidden="true">
                  <span className="count-ghost">{metric.value}</span>
                  <span className="count-live" data-count={metric.value}>
                    {metric.value}
                  </span>
                </span>
                {metric.unit ? <span className="unit"> {metric.unit}</span> : null}
              </b>
              <div className="scale" aria-hidden="true">
                <i style={{ "--w": metric.width } as CSSProperties} />
              </div>
              <div className="scale-l" aria-hidden="true">
                <span>{metric.from}</span>
                <span>{metric.to}</span>
              </div>
              <p>{flow(metric.text)}</p>
            </div>
          ))}
        </div>
        <div className="prof">
          <div className="card" data-rv="">
            <h3>{t.focus.head}</h3>
            <p className="t">{flow(t.focus.lead)}</p>
            <p>{flow(t.focus.text)}</p>
            <DialogButton
              className="ghost"
              label={t.focus.button}
              file={t.focus.dialog.file}
              kicker={t.focus.dialog.kicker}
              title={t.focus.dialog.title}
              closeLabel={close}
            >
              <RichText blocks={t.focus.dialog.body} />
            </DialogButton>
          </div>
          <div className="card" data-rv="" style={{ "--i": 1 } as CSSProperties}>
            <h3>{t.strengths.head}</h3>
            <ul className="checks">
              {t.strengths.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
