import Image from "next/image";
import type { CSSProperties } from "react";
import hall from "@/assets/journey/hall.jpg";
import hallDark from "@/assets/journey/hall-dark.jpg";
import board from "@/assets/journey/board.jpg";
import press from "@/assets/journey/press.jpg";
import road from "@/assets/journey/road.jpg";
import bead from "@/assets/journey/tyre-bead.webp";
import belt from "@/assets/journey/tyre-belt.webp";
import carcass from "@/assets/journey/tyre-carcass.webp";
import tread from "@/assets/journey/tyre-tread.webp";
import { RIDE, TIMES, type JourneyText } from "@/content/journey";
import type { CareerItem, Dictionary } from "@/content/types";
import { clockText } from "@/journey/math";
import { soften } from "@/lib/soften";
import { statementWords } from "@/lib/statement";
import { RichText } from "../RichText";
import { Sheet } from "./Sheet";
import { Passage, Plate, Track } from "./Stage";

const LAYERS = [bead, carcass, belt, tread];

/** One stage of the career with everything the application says about it. */
export function CareerDetails({ item }: { item: CareerItem }) {
  return (
    <section className="j-entry">
      <h3>{item.title}</h3>
      <p className="j-meta">
        {item.period}, {item.place}
      </p>
      <p>{item.teaser}</p>
      <RichText blocks={item.details} />
      {item.chips.length ? <p className="j-meta">{item.chips.join(", ")}</p> : null}
    </section>
  );
}

export function Departure({ t, j }: { t: Dictionary; j: JourneyText }) {
  const career = (id: string) => t.career.items.filter((item) => item.id === id);
  const voice = t.practice.voices.items.find((item) => item.doc === "michelin");
  const close = j.timetable.close;
  return (
    <>
      <Track
        id="halle"
        stops={[TIMES.halle, TIMES.presse - 5]}
        length={190}
        rest={0}
        label={j.stations.halle}
        data-hall=""
      >
        <Plate image={hallDark} eager />
        <button type="button" className="j-switch" data-switch="" aria-label={j.hall.switch} />
        <div className="j-copy j-hero" data-on="0,0.62">
          <h1>{j.hall.title}</h1>
          <p className="j-lead">{j.hall.lead}</p>
          <ul className="j-status">
            {t.hero.status.map((status) => (
              <li key={status.text}>{status.text}</li>
            ))}
          </ul>
        </div>
        <p className="j-hint j-hint-dark" data-on="0,0.1">
          {j.hall.hint}
        </p>
        <p className="j-hint j-hint-lit" data-on="0,0.6">
          {j.hall.scroll}
        </p>
      </Track>

      <Passage scene="to-press" stops={[TIMES.presse - 5, TIMES.presse]} length={310} />

      <Track
        id="presse"
        stops={[TIMES.presse, TIMES.tor - 4]}
        length={380}
        rest={0.62}
        label={j.stations.presse}
      >
        <Plate image={press} />
        <div className="j-copy j-top">
          <h2 data-on="0.14,0.86">{j.press.title}</h2>
          <p data-on="0.2,0.86">{j.press.text}</p>
        </div>
        <ol className="j-tyre">
          {j.press.layers.map((layer, index) => (
            <li key={layer.part} style={{ "--i": index } as CSSProperties}>
              <Image src={LAYERS[index]!} alt="" sizes="(min-width: 800px) 24vw, 40vw" />
              <div data-on={`${0.45 + index * 0.025},0.8`}>
                <small>{layer.part}</small>
                <b>{layer.role}</b>
                <span>
                  {layer.period}, {layer.place}
                </span>
              </div>
            </li>
          ))}
        </ol>
        {voice ? (
          <figure className="j-voice" data-on="0.56,0.8">
            <blockquote>{voice.quote}</blockquote>
            <figcaption>{voice.source}</figcaption>
          </figure>
        ) : null}
        <div className="j-actions j-corner" data-on="0.45,0.82">
          <Sheet label={j.ride.details} title={j.stations.presse} close={close} look="quiet">
            {[...career("michelin"), ...career("metallbauer")].map((item) => (
              <CareerDetails key={item.id} item={item} />
            ))}
          </Sheet>
        </div>
      </Track>

      <Passage scene="to-gate" stops={[TIMES.tor - 4, TIMES.tor]} length={190} />

      <Track id="tor" until="strasse" length={560} rest={0.3} label={j.stations.tor}>
        <Plate image={hall} />
        <div className="j-lines">
          {j.gate.lines.map((line, index) => (
            <p key={line} data-on={["0.08,0.26", "0.3,0.46", "0.49,0.62"][index]}>
              {line}
            </p>
          ))}
        </div>
        <p className="j-statement" data-on="0.66,0.95">
          {statementWords(t.statement.text).map((word, index, all) => (
            <span
              key={index}
              className={word.accent ? "j-word j-accent" : "j-word"}
              data-on={`${(0.67 + (index / all.length) * 0.17).toFixed(3)},1`}
            >
              {word.text}{" "}
            </span>
          ))}
        </p>
        <div className="j-actions j-corner" data-on="0.32,0.5">
          <Sheet label={j.gate.more} title={j.gate.more} close={close} look="quiet">
            {career("triona").map((item) => (
              <CareerDetails key={item.id} item={item} />
            ))}
          </Sheet>
        </div>
      </Track>

      <Track
        id="strasse"
        stops={[TIMES.strasse, TIMES.bahnsteig - 10]}
        length={580}
        rest={0.34}
        label={j.stations.strasse}
      >
        <Plate image={road} />
        <span
          className="j-points"
          data-shapes={j.road.shapes.map((shape) => shape.join("|")).join(";")}
          aria-hidden="true"
        />
        <div className="j-copy j-top">
          <h2 data-on="0.06,0.44">{j.road.title}</h2>
          <p data-on="0.09,0.44">{j.road.text}</p>
        </div>
        <ol className="j-posts" aria-label={j.road.posts} data-on="0.08,0.44">
          {t.credentials.fields.map((field, index) => (
            <li
              key={field.name}
              className={field.top ? "j-post j-top-grade" : "j-post"}
              data-on={`${(0.1 + index * 0.02).toFixed(3)},1`}
            >
              <b>
                <span className="sr-only">{j.road.grade} </span>
                {field.grade}
              </b>
              <span>{soften(field.name)}</span>
            </li>
          ))}
        </ol>
        <ul className="j-facts-plain">
          {j.road.shapes.map(([big, small]) => (
            <li key={big}>
              <b>{big}</b> {small}
            </li>
          ))}
        </ul>
        <div className="j-actions j-corner" data-on="0.1,0.44">
          <Sheet label={j.ride.details} title={j.road.title} close={close} look="quiet">
            {career("umschulung").map((item) => (
              <CareerDetails key={item.id} item={item} />
            ))}
          </Sheet>
        </div>
      </Track>

      <Passage
        scene="to-platform"
        stops={[TIMES.bahnsteig - 10, TIMES.bahnsteig - 3]}
        length={310}
      />
      <Passage scene="to-board" stops={[TIMES.bahnsteig - 3, TIMES.bahnsteig]} length={230} />

      <Track
        id="bahnsteig"
        stops={[TIMES.bahnsteig, TIMES["live-ticker"] - 8]}
        length={240}
        rest={0.5}
        label={j.stations.bahnsteig}
      >
        <Plate image={board} />
        {/* Lies exactly on the board that hangs on the platform. */}
        <div className="j-board" data-flaps="" data-on="0.06,0.92">
          <h2>{j.board.title}</h2>
          <ol>
            {RIDE.map((id, line) => {
              const time = clockText(TIMES[id]);
              const name = j.ride.cases[id].board;
              return (
                <li key={id} data-line={line}>
                  <a href={`#${id}`}>
                    <span className="sr-only">
                      {time} {j.stations[id]}
                    </span>
                    <span className="j-flaps" aria-hidden="true">
                      {[...time].map((letter, index) => (
                        <i key={`t${index}`}>{letter}</i>
                      ))}
                      <em />
                      {[...name.toUpperCase().padEnd(17, "\u00a0")].map((letter, index) => (
                        <i key={index}>{letter}</i>
                      ))}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
          <p>{j.board.hint}</p>
        </div>
      </Track>

      <Passage
        scene="to-train"
        stops={[TIMES["live-ticker"] - 8, TIMES["live-ticker"]]}
        length={470}
      />
    </>
  );
}
