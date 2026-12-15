import type { CSSProperties } from "react";
import { DOCUMENTS } from "@/content/documents";
import type { Dictionary } from "@/content/types";
import { documentUrl } from "@/lib/docs";
import { fill, flow } from "@/lib/inline";
import { sectionNumber } from "@/lib/sections";
import { DialogButton } from "../DialogButton";
import { SectionHead } from "../ui";

export function Credentials({ t, close }: { t: Dictionary["credentials"]; close: string }) {
  return (
    <section className="section" id="nachweise" aria-labelledby="nachweise-title">
      <div className="wrap">
        <SectionHead
          number={sectionNumber("nachweise")}
          path={t.path}
          title={t.title}
          titleId="nachweise-title"
          intro={t.intro}
        />
        <div className="certs" data-sc="view">
          <div className="card gcard" data-rv="">
            <h3>{t.gradeHead}</h3>
            <b className="g">{t.grade}</b>
            <p className="gl">
              {t.gradeLine1}
              <br />
              {t.gradeLine2}
            </p>
            <ol className="heat" aria-label={t.gradeGridAria} data-grade-grid="">
              {t.fields.map((field, index) => {
                const grade = field.grade;
                return (
                  <li
                    key={field.name}
                    className={field.top ? "g10" : "g13"}
                    title={`${field.name}: ${grade}`}
                    style={{ "--c": index } as CSSProperties}
                  >
                    <span aria-hidden="true">{grade}</span>
                    <span className="sr-only">
                      {field.name}: {grade}
                    </span>
                  </li>
                );
              })}
            </ol>
            <div className="heat-l" aria-hidden="true">
              <span>{t.legendTop}</span>
              <span className="g13">{t.legendGood}</span>
            </div>
            <DialogButton
              className="ghost"
              label={t.gradeButton}
              file={t.gradeDialog.file}
              kicker={t.gradeDialog.kicker}
              title={t.gradeDialog.title}
              closeLabel={close}
            >
              <table className="grades">
                <thead>
                  <tr>
                    <th scope="col">{t.gradeDialog.fieldCol}</th>
                    <th scope="col">{t.gradeDialog.gradeCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {t.fields.map((field) => (
                    <tr key={field.name}>
                      <td>{field.name}</td>
                      <td>{field.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DialogButton>
          </div>

          <div className="card tablecard" data-rv="" style={{ "--i": 1 } as CSSProperties}>
            <table className="dtable">
              <caption className="sr-only">{t.tableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.colDocument}</th>
                  <th scope="col">{t.colIssuer}</th>
                  <th scope="col">
                    <span className="sr-only">{t.colActions}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {DOCUMENTS.map((doc) => {
                  const text = t.documents[doc.id];
                  const url = documentUrl(doc.file);
                  return (
                    <tr key={doc.id}>
                      <td>{flow(text.title)}</td>
                      <td className="d">{text.issuer}</td>
                      <td className="a">
                        {url ? (
                          <a
                            className="ext"
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={fill(t.pdfAria, { doc: text.title })}
                          >
                            {t.pdf}
                          </a>
                        ) : (
                          <span
                            className="is-disabled ext"
                            aria-disabled="true"
                            title={t.unavailable}
                            data-placeholder="docs-base-url"
                          >
                            {t.pdf}
                          </span>
                        )}
                        {doc.verifyUrl ? (
                          <a
                            className="ext"
                            href={doc.verifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={fill(t.verifyAria, { doc: text.title })}
                          >
                            {t.verify}
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
