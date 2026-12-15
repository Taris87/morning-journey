import type { CSSProperties } from "react";
import type { Dictionary } from "@/content/types";

/**
 * Self-drawn, abstract flow of the agent systems (brief → three drafts → choice →
 * implementation → check → pull request) in the style of the workflow card. The steps are real
 * text in an ordered list, so they are also the text alternative; no paths or agent names.
 */
export function AgentFlow({ t }: { t: Dictionary["projects"]["agentFlow"] }) {
  return (
    <figure className="wf flow">
      <figcaption className="wf-head mono">
        <b>{t.name}</b>
        <em>{t.badge}</em>
      </figcaption>
      <ol className="nodes canvas-bg">
        {t.steps.map((step, index) => (
          <li className="node" key={step} style={{ "--i": index } as CSSProperties}>
            <small>{String(index + 1).padStart(2, "0")}</small>
            <b>{step}</b>
          </li>
        ))}
      </ol>
    </figure>
  );
}
