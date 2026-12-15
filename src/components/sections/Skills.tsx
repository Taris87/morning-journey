import { Fragment, type CSSProperties } from "react";
import type { Dictionary } from "@/content/types";
import { sectionNumber } from "@/lib/sections";
import { SectionHead } from "../ui";

/** One marquee row: the items twice, so the band never runs out while it slides. */
function MarqueeRow({ items, outline }: { items: string[]; outline?: boolean }) {
  return (
    <div
      className={outline ? "mq-row outline" : "mq-row"}
      data-sc="view"
      data-sc-var="--here"
      data-sc-native=""
    >
      {[0, 1].map((copy) => (
        <span className="mq-set" key={copy}>
          {items.map((item, index) => (
            <span className="mq-item" key={`${index}-${item}`}>
              {item}
              <i />
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

export function Skills({ t }: { t: Dictionary["skills"] }) {
  const half = Math.ceil(t.groups.length / 2);
  const first = t.groups.slice(0, half).flatMap((group) => group.items);
  const second = t.groups.slice(half).flatMap((group) => group.items);
  return (
    <section className="section" id="kenntnisse" aria-labelledby="kenntnisse-title">
      <div className="wrap">
        <SectionHead
          number={sectionNumber("kenntnisse")}
          path={t.path}
          title={t.title}
          titleId="kenntnisse-title"
          intro={t.intro}
        />
      </div>
      {/* Decorative band; the cards below list the same items for everyone. */}
      <div className="skill-marquee" aria-hidden="true">
        <MarqueeRow items={first} />
        <MarqueeRow items={second} outline />
      </div>
      <div className="wrap">
        {/* The stack in three layers, interface on top, data at the bottom (data-layer). While
            they rise into view the layers close up and their chips gather from scattered places;
            on phones they fly in from both sides of the screen (scroll.css). */}
        <ol
          className="layers"
          aria-label={t.layers.aria}
          data-sc="view"
          data-sc-var="--here"
          data-sc-native=""
        >
          {t.layers.items.map((layer, index) => (
            <li
              className="layer"
              key={layer.id}
              data-layer={layer.id}
              data-rv=""
              style={{ "--i": index } as CSSProperties}
            >
              <div className="layer-head">
                <h3>{layer.name}</h3>
                <p>{layer.sub}</p>
              </div>
              <ul className="stack">
                {layer.tools.map((tool, place) => (
                  <li key={tool} style={{ "--c": place } as CSSProperties}>
                    {tool}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <div className="skills" data-sc="view" data-sc-var="--here" data-sc-native="">
          {t.groups.map((group, index) => (
            <div
              className="card"
              key={group.head}
              data-rv=""
              style={{ "--i": index } as CSSProperties}
            >
              {[group, group.below].map((list) =>
                list ? (
                  <Fragment key={list.head}>
                    <h3>{list.head}</h3>
                    <ul>
                      {list.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </Fragment>
                ) : null,
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
