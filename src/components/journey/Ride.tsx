import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import cabin from "@/assets/journey/world-cabin.jpg";
import cabinFog from "@/assets/journey/world-cabin-fog.jpg";
import agents from "@/assets/journey/world-agents.jpg";
import agentsOn from "@/assets/journey/world-agents-on.jpg";
import kiosk from "@/assets/journey/world-kiosk.jpg";
import studio from "@/assets/journey/world-studio.jpg";
import ticker from "@/assets/journey/world-ticker.jpg";
import tours from "@/assets/journey/world-tours.jpg";
import tunnel from "@/assets/journey/world-tunnel.jpg";
import shotCabin from "@/assets/journey/shot-cabin.webp";
import shotCase from "@/assets/journey/shot-casecobra.webp";
import shotTicker from "@/assets/journey/shot-ticker.webp";
import shotTours from "@/assets/journey/shot-tours.webp";
import shotVitalDark from "@/assets/journey/shot-vital-dark.webp";
import shotVitalLight from "@/assets/journey/shot-vital-light.webp";
import train from "@/assets/journey/train.webp";
import shotAgents from "@/assets/projects/agenten.webp";
import shotApplication from "@/assets/projects/bewerbung.png";
import { CONTACT } from "@/content/contact";
import { RIDE, TIMES, type JourneyText } from "@/content/journey";
import { CASES } from "@/content/projects";
import type { CaseId, Dictionary } from "@/content/types";
import { flow } from "@/lib/inline";
import { RichText } from "../RichText";
import { LiquidLink } from "./Liquid";
import { Sheet } from "./Sheet";
import { PLATE_SIZES, Track } from "./Stage";
import { ColourPicker, SceneSwitch } from "./Switches";

interface World {
  front: StaticImageData;
  /** Part of the picture that stays visible when the window is wider or taller. */
  focus: string;
  shot: StaticImageData;
}

/** What passes by the window, and the real project that appears behind the pixels. */
const WORLDS: Record<CaseId, World> = {
  "live-ticker": { front: ticker, focus: "100% 46%", shot: shotTicker },
  touren: { front: tours, focus: "50% 50%", shot: shotTours },
  agenten: { front: agents, focus: "94% 74%", shot: shotAgents },
  casecobra: { front: kiosk, focus: "87% 62%", shot: shotCase },
  blockhaus: { front: cabin, focus: "96% 60%", shot: shotCabin },
  vital: { front: studio, focus: "60% 58%", shot: shotVitalLight },
  bewerbung: { front: tunnel, focus: "50% 50%", shot: shotApplication },
};

/** Share by which neighbouring scenes overlap: one world leaves while the next one arrives. */
const OVERLAP = 0.07;

/** Lines of the page's own source, for the last scene. Read once, when the page is built. */
function sourceLines(): string[] {
  const file = join(process.cwd(), "src", "journey", "pixels.ts");
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => line.trim().length > 12)
    .slice(24, 78);
}

function ProjectDetails({ id, t }: { id: CaseId; t: Dictionary["projects"] }) {
  const text = t.cases[id];
  const project = CASES.find((entry) => entry.id === id);
  const { log, dialogs } = t.liveTicker;
  return (
    <>
      <p className="j-meta">{text.cid}</p>
      <dl className="j-defs">
        {text.definitions.map((item) => (
          <div key={item.term}>
            <dt>{item.term}</dt>
            <dd>{flow(item.value)}</dd>
          </div>
        ))}
        <div>
          <dt>Stack</dt>
          <dd>{text.stack.join(", ")}</dd>
        </div>
      </dl>
      {id === "live-ticker" ? (
        <>
          <ol className="j-steps">
            {log.map((step) => (
              <li key={step.title}>
                <b>{step.title}</b> {step.text}
              </li>
            ))}
          </ol>
          {[dialogs.tech, dialogs.result, dialogs.privacy].map((dialog) => (
            <section className="j-entry" key={dialog.file}>
              <h3>{dialog.title}</h3>
              <RichText blocks={dialog.body} />
            </section>
          ))}
        </>
      ) : null}
      {id === "agenten" ? (
        <ol className="j-steps j-flow">
          {t.agentFlow.steps.map((step) => (
            <li key={step}>
              <b>{step}</b>
            </li>
          ))}
        </ol>
      ) : null}
      {project?.whole ? (
        <figure className="j-whole">
          <Image src={project.image} alt={text.imageAlt} sizes="(min-width: 900px) 760px, 92vw" />
          {project.credit ? <figcaption>{project.credit}</figcaption> : null}
        </figure>
      ) : null}
    </>
  );
}

export function Ride({ t, j }: { t: Dictionary; j: JourneyText }) {
  const r = j.ride;
  const newTab = t.ui.newTab;
  const extras: Partial<Record<CaseId, { over?: ReactNode; control?: ReactNode }>> = {
    "live-ticker": {
      control: (
        <p className="j-entry-line">
          <span className="j-raw">{r.entry.raw}</span>
          <span className="j-clean">{r.entry.clean}</span>
          <small>{r.entry.sample}</small>
        </p>
      ),
    },
    touren: {
      over: (
        <svg className="j-route" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <path pathLength={1} d="M 590 925 C 740 740 870 590 1010 460 S 1290 190 1640 50" />
          <circle cx="742" cy="742" r="11" />
          <circle cx="1010" cy="460" r="11" />
          <circle cx="1392" cy="152" r="11" />
        </svg>
      ),
    },
    agenten: {
      over: (
        <Image
          src={agentsOn}
          alt=""
          fill
          sizes={PLATE_SIZES}
          data-front="released"
          className="j-on-top"
        />
      ),
      control: <SceneSwitch off={r.release.ask} on={r.release.done} state="released" />,
    },
    casecobra: {
      control: (
        <ColourPicker label={r.colours.label} names={r.colours.names} sample={r.colours.case} />
      ),
    },
    blockhaus: {
      over: <Image src={cabinFog} alt="" fill sizes={PLATE_SIZES} className="j-fog" />,
    },
    vital: {
      over: <span className="j-blinds" />,
      control: <SceneSwitch off={r.blinds.dark} on={r.blinds.light} state="dark" />,
    },
    bewerbung: {
      over: <pre className="j-source">{sourceLines().join("\n")}</pre>,
    },
  };

  return (
    <Track
      id="live-ticker"
      stops={[...RIDE.map((id) => TIMES[id]), TIMES.stadt - 1]}
      length={1560}
      over={0.7}
      rest={0.095}
      dial="small"
      className="j-ride"
    >
      <div className="j-carriage">
        <div className="j-window">
          <span className="j-passing" aria-hidden="true" />
          {RIDE.map((id, index) => {
            const world = WORLDS[id];
            const step = 1 / RIDE.length;
            const from = index ? (index - OVERLAP) * step : 0;
            const to = index < RIDE.length - 1 ? (index + 1 + OVERLAP) * step : 1;
            const text = r.cases[id];
            const project = CASES.find((entry) => entry.id === id);
            const extra = extras[id];
            return (
              <article
                key={id}
                id={index ? id : undefined}
                className="j-scene"
                data-project={id}
                data-q={`${from.toFixed(4)},${to.toFixed(4)}`}
                data-first={index ? undefined : ""}
                data-last={index === RIDE.length - 1 ? "" : undefined}
                aria-labelledby={`${id}-title`}
              >
                <div
                  className="j-view"
                  data-pixels=""
                  data-region="0.44,0.13,0.975,0.87"
                  data-region-phone="0.04,0.06,0.96,0.94"
                >
                  <div className="j-behind">
                    <Image src={world.shot} alt="" fill sizes="20vw" className="j-blur" />
                    <div className="j-shot">
                      <Image
                        src={world.shot}
                        alt={t.projects.cases[id].imageAlt}
                        fill
                        sizes="(min-width: 800px) 52vw, 92vw"
                      />
                      {id === "vital" ? (
                        <Image
                          src={shotVitalDark}
                          alt=""
                          fill
                          sizes="(min-width: 800px) 52vw, 92vw"
                          className="j-on-top"
                        />
                      ) : null}
                    </div>
                  </div>
                  <Image
                    src={world.front}
                    alt=""
                    fill
                    sizes={PLATE_SIZES}
                    data-front=""
                    style={{ "--focus": world.focus } as CSSProperties}
                  />
                  <canvas aria-hidden="true" />
                  {extra?.over}
                </div>
                <div className="j-panel">
                  <h2 id={`${id}-title`}>{text.title}</h2>
                  <p>{text.text}</p>
                  <p className="j-tech">{text.tech}</p>
                  {extra?.control}
                  <div className="j-actions">
                    {project?.demo ? (
                      <LiquidLink href={project.demo} external={newTab}>
                        {id === "blockhaus" || id === "vital" ? r.visit : r.demo}
                      </LiquidLink>
                    ) : null}
                    <Sheet
                      label={r.details}
                      ariaLabel={`${r.details}: ${j.stations[id]}`}
                      title={t.projects.cases[id].title}
                      close={j.timetable.close}
                      look="quiet"
                    >
                      <ProjectDetails id={id} t={t.projects} />
                    </Sheet>
                    {project?.code ? (
                      <a
                        className="j-text"
                        href={project.code}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {r.code}
                        <span className="sr-only">
                          : {j.stations[id]} {newTab}
                        </span>
                      </a>
                    ) : null}
                    {index === RIDE.length - 1 ? (
                      <LiquidLink href={CONTACT.github} external={newTab}>
                        {r.github}
                      </LiquidLink>
                    ) : null}
                  </div>
                </div>
                {project?.credit ? <small className="j-credit">{project.credit}</small> : null}
              </article>
            );
          })}
        </div>
        <Image src={train} alt="" fill sizes={PLATE_SIZES} className="j-train" />
      </div>
      <p className="j-hint j-hint-pixels">{r.pixels}</p>
    </Track>
  );
}
