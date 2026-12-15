import Image from "next/image";
import type { CSSProperties } from "react";
import { CASES, MINIS, type CaseProject } from "@/content/projects";
import type { Dictionary } from "@/content/types";
import { AgentFlow } from "../AgentFlow";
import { CaseGallery } from "../CaseGallery";
import { DialogButton } from "../DialogButton";
import { countByFilter } from "@/lib/filter";
import { sectionNumber } from "@/lib/sections";
import { FilterProvider, Filterable, ProjectFilter } from "../ProjectFilter";
import { RichText } from "../RichText";
import { ExternalLink, SectionHead, Shot } from "../ui";
import { flow } from "@/lib/inline";

const CASE_SIZES: [string | null, string][] = [
  ["(min-width: 1344px)", "720px"],
  ["(min-width: 900px)", "58vw"],
  [null, "100vw"],
];
const WHOLE_SIZES = "(min-width: 900px) 885px, 92vw";
const MINI_SIZES: [string | null, string][] = [
  ["(min-width: 1100px)", "310px"],
  ["(min-width: 600px)", "50vw"],
  [null, "100vw"],
];

const FILTER_COUNTS = countByFilter([...CASES, ...MINIS].map((project) => project.category));
const CASE_CATEGORIES = CASES.map((project) => project.category);

/** Definitions of a case (role, task, process …), shared by the case and its details dialog. */
function Definitions({ items }: { items: { term: string; value: string }[] }) {
  return (
    <>
      {items.map((item) => (
        <div className="def" key={item.term}>
          <dt>{item.term}</dt>
          <dd>{flow(item.value)}</dd>
        </div>
      ))}
    </>
  );
}

/** The first texts of a case after its teaser, for the shortened text on a stack card. */
function previewOf(items: { term: string; value: string }[]): string {
  const texts = items.map((item) => item.value).filter((value) => value.length > 60);
  return ` ${texts.slice(0, 3).join(" ")}`;
}

function StackList({ items }: { items: string[] }) {
  return (
    <ul className="stack">
      {items.map((chip) => (
        <li key={chip}>{chip}</li>
      ))}
    </ul>
  );
}

/** The steps of a project as text: the process log of the live ticker or the agent flow. */
function CasePanel({ panel, t }: { panel: CaseProject["panel"]; t: Dictionary["projects"] }) {
  if (!panel) return null;
  if (panel === "flow") return <AgentFlow t={t.agentFlow} />;
  const log = t.liveTicker;
  return (
    <div className="log">
      <div className="bar">
        <span>{log.logBar}</span>
        <span>{log.logSteps}</span>
      </div>
      <ol>
        {log.log.map((row, index) => (
          <li key={row.title}>
            <b aria-hidden="true">[{String(index + 1).padStart(2, "0")}]</b>
            <strong>{row.title}</strong>
            <span>{flow(row.text)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CaseMedia({ project, t }: { project: CaseProject; t: Dictionary["projects"] }) {
  return (
    <div className="browser">
      {project.illustration ? null : (
        <div className="bar" aria-hidden="true">
          <i />
          <i />
          <i />
          {project.browserUrl ? <span>{project.browserUrl}</span> : null}
        </div>
      )}
      <Shot
        image={project.image}
        crop={project.crop}
        alt={t.cases[project.id].imageAlt}
        sizes={CASE_SIZES}
        credit={project.credit}
      />
    </div>
  );
}

/**
 * Case studies and the smaller learning projects. On wide, tall desktop windows the cases form a
 * horizontal gallery (CaseGallery) of compact cards: number, title, teaser, stack and medium.
 * Role, task, process and the other definitions then open in a details dialog per case (with the
 * steps of the project and the uncropped screenshot), so nothing becomes unreachable. On phones and small
 * tablets the cases are a stack of compact cards; a tap on a card or its details button opens the
 * whole project in the same dialog (the `stack-only` parts are displayed there). Everywhere else,
 * and without JavaScript, the cases show everything in their vertical layout.
 */
export function Projects({
  t,
  newTab,
  close,
  details,
}: {
  t: Dictionary["projects"];
  newTab: string;
  close: string;
  /** Label of the details buttons (shared with the career entries). */
  details: string;
}) {
  const dialogs = t.liveTicker.dialogs;
  return (
    <section className="section" id="projekte" aria-labelledby="projekte-title">
      <div className="wrap">
        <FilterProvider>
          <SectionHead
            number={sectionNumber("projekte")}
            path={t.path}
            title={t.title}
            titleId="projekte-title"
            intro={t.intro}
          >
            <ProjectFilter
              label={t.filterAria}
              names={t.filters}
              shown={t.shown}
              counts={FILTER_COUNTS}
            />
          </SectionHead>

          <div className="filter-area">
            <CaseGallery categories={CASE_CATEGORIES} title={t.title} t={t.gallery}>
              {CASES.map((project, index) => {
                const text = t.cases[project.id];
                const number = String(index + 1).padStart(2, "0");
                const liveTicker = project.id === "live-ticker";
                const links = liveTicker || project.demo || project.code;
                const projectLinks = (
                  <>
                    {project.demo ? (
                      <ExternalLink
                        href={project.demo}
                        newTab={newTab}
                        ariaLabel={`${t.liveDemo}: ${text.title} ${newTab}`}
                      >
                        {t.liveDemo}
                      </ExternalLink>
                    ) : null}
                    {project.code ? (
                      <ExternalLink
                        href={project.code}
                        newTab={newTab}
                        ariaLabel={`${t.sourceCode}: ${text.title} ${newTab}`}
                      >
                        {t.sourceCode}
                      </ExternalLink>
                    ) : null}
                  </>
                );
                return (
                  <Filterable
                    key={project.id}
                    id={`case-${project.id}`}
                    category={project.category}
                    className={index % 2 === 1 ? "case flip" : "case"}
                    before={CASE_CATEGORIES.slice(0, index)}
                  >
                    <div
                      className="media"
                      data-side={index % 2 === 1 ? "right" : "left"}
                      data-sc="view"
                      data-sc-media="(min-width: 900px)"
                    >
                      <span className="case-num" aria-hidden="true">
                        {number}
                      </span>
                      <CaseMedia project={project} t={t} />
                      {project.panel ? (
                        <div className="case-panel">
                          <CasePanel panel={project.panel} t={t} />
                        </div>
                      ) : null}
                    </div>
                    <div>
                      <span className="cid">
                        {number} · {text.cid}
                      </span>
                      <h3>{flow(text.title)}</h3>
                      {/* One line for the compact gallery card (shown only there). */}
                      <p className="teaser">{flow(text.teaser)}</p>
                      {/* Card of the phone stack: as much of the text as fits, then "mehr …". */}
                      <p className="preview">
                        {text.teaser}
                        <span aria-hidden="true">
                          {previewOf(text.definitions)}
                          <i>{t.more}</i>
                        </span>
                      </p>
                      <dl>
                        <Definitions items={text.definitions} />
                        <dt>Stack</dt>
                        <dd>
                          <StackList items={text.stack} />
                        </dd>
                      </dl>
                      <div className={links ? "links" : "links only-details"}>
                        {/* Gallery card only: role, task, process … of this case. */}
                        <DialogButton
                          className="details"
                          label={details}
                          ariaLabel={`${details}: ${text.title}`}
                          file={`details/${project.id}.md`}
                          kicker={`${number} · ${text.cid}`}
                          title={text.title}
                          closeLabel={close}
                          lazy
                        >
                          <div className="stack-only">
                            <CaseMedia project={project} t={t} />
                          </div>
                          <dl className="case-details">
                            <Definitions items={text.definitions} />
                            <div className="def stack-only">
                              <dt>Stack</dt>
                              <dd>
                                <StackList items={text.stack} />
                              </dd>
                            </div>
                          </dl>
                          {project.whole ? (
                            <Image
                              className="case-whole"
                              src={project.image}
                              alt={text.imageAlt}
                              sizes={WHOLE_SIZES}
                            />
                          ) : null}
                          <CasePanel panel={project.panel} t={t} />
                          {liveTicker ? (
                            <div className="stack-only">
                              {[dialogs.tech, dialogs.result, dialogs.privacy].map((dialog) => (
                                <section key={dialog.file}>
                                  <h3>{dialog.title}</h3>
                                  <RichText blocks={dialog.body} />
                                </section>
                              ))}
                            </div>
                          ) : null}
                          <div className="links stack-only">{projectLinks}</div>
                        </DialogButton>
                        {liveTicker ? (
                          <>
                            <DialogButton
                              className="more"
                              label={t.liveTicker.buttons.tech}
                              file={dialogs.tech.file}
                              kicker={dialogs.tech.kicker}
                              title={dialogs.tech.title}
                              closeLabel={close}
                            >
                              <RichText blocks={dialogs.tech.body} />
                            </DialogButton>
                            <DialogButton
                              className="more"
                              label={t.liveTicker.buttons.result}
                              file={dialogs.result.file}
                              kicker={dialogs.result.kicker}
                              title={dialogs.result.title}
                              closeLabel={close}
                            >
                              <RichText blocks={dialogs.result.body} />
                            </DialogButton>
                            <DialogButton
                              className="more"
                              label={t.liveTicker.buttons.privacy}
                              file={dialogs.privacy.file}
                              kicker={dialogs.privacy.kicker}
                              title={dialogs.privacy.title}
                              closeLabel={close}
                            >
                              <RichText blocks={dialogs.privacy.body} />
                            </DialogButton>
                          </>
                        ) : null}
                        {projectLinks}
                      </div>
                    </div>
                  </Filterable>
                );
              })}
            </CaseGallery>

            <div className="minis">
              {MINIS.map((mini, index) => {
                const text = t.minis[mini.id];
                return (
                  <Filterable
                    key={mini.id}
                    id={`mini-${mini.id}`}
                    category={mini.category}
                    className="mini"
                  >
                    <Shot image={mini.image} crop={mini.crop} alt="" sizes={MINI_SIZES} />
                    <div className="b" style={{ "--i": index } as CSSProperties}>
                      <h3>{flow(text.title)}</h3>
                      <p>{flow(text.text)}</p>
                      <div className="l">
                        {mini.open ? (
                          <ExternalLink
                            href={mini.open}
                            newTab={newTab}
                            ariaLabel={`${t.miniLinks.open}: ${text.title} ${newTab}`}
                          >
                            {t.miniLinks.open}
                          </ExternalLink>
                        ) : null}
                        {mini.demo ? (
                          <ExternalLink
                            href={mini.demo}
                            newTab={newTab}
                            ariaLabel={`${t.miniLinks.demo}: ${text.title} ${newTab}`}
                          >
                            {t.miniLinks.demo}
                          </ExternalLink>
                        ) : null}
                        {mini.code ? (
                          <ExternalLink
                            href={mini.code}
                            newTab={newTab}
                            ariaLabel={`${t.miniLinks.code}: ${text.title} ${newTab}`}
                          >
                            {t.miniLinks.code}
                          </ExternalLink>
                        ) : null}
                      </div>
                    </div>
                  </Filterable>
                );
              })}
            </div>
          </div>
          <p className="hint">{flow(t.note)}</p>
        </FilterProvider>
      </div>
    </section>
  );
}
