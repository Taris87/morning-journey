import Image from "next/image";
import type { CSSProperties } from "react";
import hall from "@/assets/journey/hall.jpg";
import hallDark from "@/assets/journey/hall-dark.jpg";
import platform from "@/assets/journey/platform.jpg";
import press from "@/assets/journey/press.jpg";
import road from "@/assets/journey/road.jpg";
import roadLow from "@/assets/journey/road-low.jpg";
import bead from "@/assets/journey/tyre-bead.webp";
import belt from "@/assets/journey/tyre-belt.webp";
import carcass from "@/assets/journey/tyre-carcass.webp";
import tread from "@/assets/journey/tyre-tread.webp";
import { RIDE, TIMES, type JourneyText } from "@/content/journey";
import type { CareerItem, Dictionary } from "@/content/types";
import { clockText } from "@/journey/math";
import { statementWords } from "@/lib/statement";
import { RichText } from "../RichText";
import { Sheet } from "./Sheet";
import { FilmCanvas, Passage, Plate, Track } from "./Stage";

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
        length={200}
        over={0}
        rest={0}
        label={j.stations.halle}
        data-hall=""
      >
        <div className="j-zoom">
          <Plate image={hall} eager />
          <Plate image={hallDark} eager className="j-dark" />
          <span className="j-ember" aria-hidden="true" />
          <span className="j-haze" aria-hidden="true" />
        </div>
        <button type="button" className="j-switch" data-switch="" aria-label={j.hall.switch} />
        <div className="j-copy j-hero">
          <h1>{j.hall.title}</h1>
          <p className="j-lead">{j.hall.lead}</p>
          <ul className="j-status">
            {t.hero.status.map((status) => (
              <li key={status.text}>{status.text}</li>
            ))}
          </ul>
        </div>
        <p className="j-hint j-hint-dark">{j.hall.hint}</p>
        <p className="j-hint j-hint-lit">{j.hall.scroll}</p>
      </Track>

      <Passage
        film="press"
        image={hall}
        stops={[TIMES.presse - 5, TIMES.presse]}
        length={380}
        range={[0.1, 0.86]}
      />

      <Track
        id="presse"
        until="tor"
        length={400}
        over={0.35}
        rest={0.62}
        dial="small"
        label={j.stations.presse}
      >
        <div className="j-zoom">
          <Plate image={press} />
        </div>
        <div className="j-copy j-top">
          <h2 data-on="0.14,0.9">{j.press.title}</h2>
          <p data-on="0.2,0.9">{j.press.text}</p>
        </div>
        <ol className="j-tyre">
          {j.press.layers.map((layer, index) => (
            <li key={layer.part} style={{ "--i": index } as CSSProperties}>
              <Image src={LAYERS[index]!} alt="" sizes="(min-width: 800px) 24vw, 40vw" />
              <div data-on={`${0.5 + index * 0.03},0.84`}>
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
          <figure className="j-voice" data-on="0.63,0.84">
            <blockquote>{voice.quote}</blockquote>
            <figcaption>{voice.source}</figcaption>
          </figure>
        ) : null}
        <div className="j-actions j-corner" data-on="0.5,0.86">
          <Sheet label={j.ride.details} title={j.stations.presse} close={close} look="quiet">
            {[...career("michelin"), ...career("metallbauer")].map((item) => (
              <CareerDetails key={item.id} item={item} />
            ))}
          </Sheet>
        </div>
      </Track>

      <Track id="tor" until="strasse" length={620} over={0.6} rest={0.3} label={j.stations.tor}>
        <Plate image={hall}>
          <FilmCanvas film="gate" range={[0.1, 0.92]} />
        </Plate>
        <div className="j-lines">
          {j.gate.lines.map((line, index) => (
            <p key={line} data-on={["0.12,0.28", "0.32,0.47", "0.5,0.62"][index]}>
              {line}
            </p>
          ))}
        </div>
        <p className="j-statement" data-on="0.66,0.97">
          {statementWords(t.statement.text).map((word, index, all) => (
            <span
              key={index}
              className={word.accent ? "j-accent" : undefined}
              style={{ "--at": (0.67 + (index / all.length) * 0.2).toFixed(3) } as CSSProperties}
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
        length={640}
        over={0.4}
        rest={0.34}
        label={j.stations.strasse}
      >
        <div className="j-zoom">
          <Plate image={road}>
            <FilmCanvas film="road" range={[0.07, 0.94]} />
          </Plate>
        </div>
        <canvas
          className="j-points"
          data-shapes={j.road.shapes.map((shape) => shape.join("|")).join(";")}
          data-range="0.44,0.99"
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
              className={field.top ? "j-top-grade" : undefined}
              style={{ "--i": index, "--at": (0.12 + index * 0.022).toFixed(3) } as CSSProperties}
            >
              <b>
                <span className="sr-only">{j.road.grade} </span>
                {field.grade}
              </b>
              <span>{field.name}</span>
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
        film="platform"
        image={roadLow}
        stops={[TIMES.bahnsteig - 10, TIMES.bahnsteig]}
        length={360}
        range={[0.1, 0.87]}
      />

      <Track
        id="bahnsteig"
        stops={[TIMES.bahnsteig, TIMES["live-ticker"] - 8]}
        length={300}
        over={0.3}
        rest={0.5}
        dial="small"
        label={j.stations.bahnsteig}
      >
        <div className="j-zoom">
          <Plate image={platform} />
        </div>
        <div className="j-board" data-flaps="">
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
        film="boarding"
        image={platform}
        stops={[TIMES["live-ticker"] - 8, TIMES["live-ticker"]]}
        length={440}
        range={[0.08, 0.9]}
      />
    </>
  );
}
