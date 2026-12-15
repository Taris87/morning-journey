import Image from "next/image";
import type { CSSProperties } from "react";
import codeScene from "@/assets/scenes/stage-code.jpg";
import plantScene from "@/assets/scenes/stage-plant.jpg";
import type { CareerItem, Dictionary } from "@/content/types";
import { flow } from "@/lib/inline";

// The photos cover a stage of up to 80vh: on upright phones their width follows that height (about
// 140vh). Half of it is asked for, which is sharp on dense screens without loading the original.
const STAGE_SIZES = "(max-width: 767px) 75vh, (min-width: 1344px) 1280px, 95vw";

/**
 * Pinned scene above the commit graph: the production hall turns into a software workspace
 * while the visitor scrolls, and three stations of the career are called out on the way.
 * Purely visual (the graph below holds the same facts), so it is hidden from assistive tech.
 */
export function CareerStage({ t }: { t: Dictionary["career"] }) {
  const chapters = t.stage.chapters
    .map((id) => t.items.find((item) => item.id === id))
    .filter((item): item is CareerItem => Boolean(item));
  return (
    <div
      className="career-stage force-dark"
      aria-hidden="true"
      data-sc="pin"
      data-sc-var="--gone"
      data-sc-steps={chapters.length}
    >
      <noscript>
        <style>{".career-stage{height:auto}.stage-sticky{position:relative;top:auto}"}</style>
      </noscript>
      <div className="stage-sticky">
        <div className="stage-media">
          <Image className="stage-img plant" src={plantScene} alt="" fill sizes={STAGE_SIZES} />
          <Image className="stage-img code" src={codeScene} alt="" fill sizes={STAGE_SIZES} />
          <span className="stage-scan" />
          <span className="stage-shade" />
        </div>
        <div className="stage-copy">
          <p className="stage-kicker mono">{t.stage.kicker}</p>
          <p className="stage-words">
            <span className="from">{t.stage.from}</span>
            <span className="arrow" />
            <span className="to">{t.stage.to}</span>
          </p>
          <ol className="stage-chapters">
            {chapters.map((item, index) => (
              <li key={item.id} style={{ "--k": index } as CSSProperties}>
                <time className="mono">{item.period}</time>
                <b>{item.title}</b>
                <span className="mono">{flow(item.place)}</span>
              </li>
            ))}
          </ol>
          <div className="stage-meter">
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}
