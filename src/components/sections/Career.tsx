import type { Dictionary } from "@/content/types";
import { sectionNumber } from "@/lib/sections";
import { CareerStage } from "../CareerStage";
import { CommitDetails } from "../CommitDetails";
import { GraphFill } from "../GraphFill";
import { RichText } from "../RichText";
import { SectionHead } from "../ui";
import { flow } from "@/lib/inline";

export function Career({ t }: { t: Dictionary["career"] }) {
  return (
    <section className="section" id="weg" aria-labelledby="weg-title">
      <div className="wrap">
        <SectionHead
          number={sectionNumber("weg")}
          path={t.path}
          title={t.title}
          titleId="weg-title"
          intro={t.intro}
        />
      </div>
      <CareerStage t={t} />
      <div className="wrap">
        <div className="graph-wrap" data-sc="view" data-sc-var="--here">
          <GraphFill />
          <ol className="graph" data-graph="">
            {t.items.map((item) => {
              const classes = ["commit", item.old ? "old" : "", item.branch ? "branch" : ""]
                .filter(Boolean)
                .join(" ");
              return (
                <li className={classes} key={item.id} data-rv="">
                  {item.branch ? <span className="twig" aria-hidden="true" /> : null}
                  <time>{item.period}</time>
                  <div>
                    <h3>{flow(item.title)}</h3>
                    <span className="w">{flow(item.place)}</span>
                    <p>{flow(item.teaser)}</p>
                    {item.branch ? <span className="branch-chip">{t.partOfRetraining}</span> : null}
                  </div>
                  {item.chips.length ? (
                    <ul className="stack">
                      {item.chips.map((chip) => (
                        <li key={chip}>{chip}</li>
                      ))}
                    </ul>
                  ) : (
                    <span />
                  )}
                  <CommitDetails openLabel={t.details} closeLabel={t.close} title={item.title}>
                    <RichText blocks={item.details} />
                  </CommitDetails>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
