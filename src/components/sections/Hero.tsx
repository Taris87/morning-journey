import type { CSSProperties } from "react";
import type { Dictionary } from "@/content/types";
import { Portrait } from "../Portrait";
import { WorldBar } from "../WorldBar";
import { flow } from "@/lib/inline";

const order = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * Opening of the first world: portrait line, the name large over the world's photo (on the
 * fixed world stage), introduction and workflow card, and the five worlds as a bar below.
 */
export function Hero({ t, worlds }: { t: Dictionary["hero"]; worlds: Dictionary["worlds"] }) {
  const workflowTitleId = "workflow-title";
  return (
    <section
      className="hero"
      id="start"
      aria-labelledby="hero-title"
      data-sc="exit"
      data-sc-var="--gone"
    >
      <div className="wrap">
        <div>
          <div className="who" data-load="" style={order(0)}>
            <Portrait t={t.portrait} />
            <p>
              <b>{t.whoTitle}</b>
              {t.whoSub}
            </p>
          </div>
          <h1 id="hero-title">
            <span data-load="mask" style={order(1)}>
              Steven
            </span>
            <span data-load="mask" style={order(2)}>
              <span className="surname-fill">Cleveland</span>
            </span>
          </h1>
          <p className="lead" data-load="" style={order(3)}>
            <strong>{flow(t.leadStrong)}</strong>
            {flow(t.leadRest)}
          </p>
          <ul className="status" data-load="" style={order(4)}>
            {t.status.map((item) => (
              <li key={item.text} className={item.waiting ? "wait" : undefined}>
                {item.text}
              </li>
            ))}
          </ul>
          <div className="ctas" data-load="" style={order(5)}>
            <a className="btn primary" href="#projekte">
              <span className="arr">{t.ctaPrimary}</span>
            </a>
            <a className="btn" href="#kontakt">
              {t.ctaSecondary}
            </a>
          </div>
        </div>

        <figure
          className="wf"
          data-load="fade"
          data-workflow=""
          style={order(3)}
          aria-labelledby={workflowTitleId}
          aria-describedby="workflow-desc"
        >
          <figcaption className="wf-head mono">
            <span id={workflowTitleId}>
              <b>{t.workflow.name}</b>
              {`\u00a0· ${t.workflow.context}`}
            </span>
            <em>{t.workflow.badge}</em>
          </figcaption>
          <p className="sr-only" id="workflow-desc">
            {t.workflow.srDescription}
          </p>
          <ol className="nodes canvas-bg">
            {t.workflow.nodes.map((node, index) => (
              <li
                className="node"
                key={node.title}
                data-step={index}
                data-state={node.state}
                aria-current={node.state === "current" ? "step" : undefined}
                style={order(index)}
              >
                <small>{`${String(index + 1).padStart(2, "0")}\u00a0· ${node.label}`}</small>
                <b>{node.title}</b>
                <span>{flow(node.sub)}</span>
              </li>
            ))}
          </ol>
          <ul className="wf-foot">
            {t.workflow.chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        </figure>

        <div className="hero-worlds" data-load="" style={order(6)}>
          <WorldBar t={worlds} />
        </div>
      </div>
      <p className="hero-scroll mono" aria-hidden="true" data-load="fade" style={order(7)}>
        {worlds.scrollHint}
      </p>
    </section>
  );
}
