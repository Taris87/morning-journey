import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import door from "@/assets/journey/door.jpg";
import steam from "@/assets/journey/door-steam.jpg";
import facade from "@/assets/journey/facade.jpg";
import lift from "@/assets/journey/lift.jpg";
import table from "@/assets/journey/table.jpg";
import { CONTACT } from "@/content/contact";
import { DOCUMENTS } from "@/content/documents";
import { TIMES, noteFor, type JourneyText } from "@/content/journey";
import { PORTFOLIO_URL } from "@/content/projects";
import type { Dictionary } from "@/content/types";
import { cvUrl, documentUrl } from "@/lib/docs";
import type { Locale } from "@/lib/i18n";
import { flow, renderInline } from "@/lib/inline";
import { Portrait } from "../Portrait";
import { RichText } from "../RichText";
import { CareerDetails, GradeTable, SkillList } from "./Details";
import { LiquidLink } from "./Liquid";
import { Sheet } from "./Sheet";
import { Passage, Plate, Track } from "./Stage";
import { LayerSwitch } from "./Switches";

/** Share of the lift's way that belongs to one floor, and where the floor with this index starts. */
const FLOOR = 0.86 / DOCUMENTS.length;
const floorStart = (index: number) => 0.1 + index * FLOOR;
/** A floor is on the screen a little before and after the lift passes it. */
const floorSpan = (index: number) =>
  [floorStart(index) - FLOOR * 0.35, floorStart(index) + FLOOR * 1.35]
    .map((at) => at.toFixed(4))
    .join(",");

export function Arrival({ t, j, locale }: { t: Dictionary; j: JourneyText; locale: Locale }) {
  const close = j.timetable.close;
  const newTab = t.ui.newTab;
  const skills = t.skills.groups.flatMap((group, paper) =>
    [...group.items, ...(group.below?.items ?? [])].map((name) => ({ name, paper })),
  );
  const layersOf = (skill: string) =>
    t.skills.layers.items
      .filter((layer) => layer.tools.includes(skill))
      .map((layer) => layer.id)
      .join(" ");
  const voices = t.practice.voices.items.filter((item) => item.doc === "praxis");
  const practice = t.career.items.filter((item) => item.id === "praxisphase");
  const cv = cvUrl();
  const count = DOCUMENTS.length;

  return (
    <>
      <Passage scene="to-city" stops={[TIMES.stadt - 4, TIMES.stadt]} length={660} />

      <Track
        id="stadt"
        stops={[TIMES.stadt, TIMES.aufzug - 6]}
        length={820}
        rest={0.14}
        label={j.stations.stadt}
      >
        <Plate image={facade} />
        {/* One note in every window: the painter puts the facade exactly behind this box. */}
        <div className="j-front" data-slot="facade" data-on="-1,0.895">
          <ul className="j-skills">
            {skills.map(({ name, paper }, index) => (
              <li
                key={name}
                data-skill=""
                data-layers={layersOf(name)}
                data-paper={paper}
                style={{ "--i": index, "--tilt": `${((index * 7) % 5) - 2}deg` } as CSSProperties}
              >
                <span className="sr-only">{name}</span>
                <span className="j-note" aria-hidden="true">
                  {noteFor(name)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {/* From the third shop on the words stand on the other side. */}
        <i className="j-flip" data-on="0.265,0.6" aria-hidden="true" />
        <div className="j-copy j-practice" data-on="0.09,0.525">
          <h2>{j.city.practice}</h2>
          <ol>
            {t.practice.modules.map((module, index) => (
              <li
                key={module.tab}
                data-on={["-1,0.188", "0.19,0.288", "0.29,0.388", "0.39,0.458"][index]}
              >
                <h3>{module.title}</h3>
                <p>{module.text}</p>
                <p className="j-tech">{module.chips.join(", ")}</p>
              </li>
            ))}
            <li data-on="0.46,1" className="j-voices">
              {voices.map((voice) => (
                <figure key={voice.quote}>
                  <blockquote>{voice.quote}</blockquote>
                  <figcaption>{voice.source}</figcaption>
                </figure>
              ))}
            </li>
          </ol>
          <div className="j-actions">
            <Sheet label={j.ride.details} title={t.practice.title} close={close} look="quiet">
              {practice.map((item) => (
                <CareerDetails key={item.id} item={item} />
              ))}
            </Sheet>
          </div>
        </div>
        <div className="j-lit" data-on="0.64,0.895">
          <h2>{j.city.skills}</h2>
          <LayerSwitch
            label={j.city.layers}
            all={j.city.all}
            layers={t.skills.layers.items.map(({ id, name }) => ({ id, name }))}
          />
          <Sheet label={j.ride.details} title={t.skills.title} close={close} look="quiet">
            <SkillList t={t.skills} />
          </Sheet>
        </div>
      </Track>

      <Passage scene="to-lift" stops={[TIMES.aufzug - 6, TIMES.aufzug]} length={470} tone={0.37} />

      <Track
        id="aufzug"
        stops={[TIMES.aufzug, TIMES.tuer - 3]}
        length={900}
        rest={0.05}
        tone="day"
        label={j.stations.aufzug}
      >
        <Plate image={lift} />
        {/* A screen hangs in front of the glass. At every floor the next document runs through it. */}
        <div className="j-screen" data-on="0.012,0.985">
          <div className="j-levels">
            <div
              className="j-copy j-top j-lift-copy"
              data-q={floorSpan(-1)}
              data-rest="0.5"
              data-slide="first"
            >
              <b className="j-level" aria-hidden="true">
                E
              </b>
              <div className="j-words">
                <h2>{j.lift.title}</h2>
                <p>{j.lift.text}</p>
                <div className="j-actions">
                  <Sheet
                    label={t.credentials.gradeButton}
                    title={t.credentials.gradeDialog.title}
                    close={close}
                    look="quiet"
                  >
                    <GradeTable t={t.credentials} />
                  </Sheet>
                </div>
              </div>
            </div>
            <ol className="j-floors">
              {DOCUMENTS.map((doc, index) => {
                const text = t.credentials.documents[doc.id];
                const href = documentUrl(doc.file);
                return (
                  <li
                    key={doc.id}
                    id={`etage-${index + 1}`}
                    data-q={floorSpan(index)}
                    data-rest="0.5"
                    data-slide={index === count - 1 ? "last" : ""}
                    data-floor-at={`${floorStart(index)},${FLOOR.toFixed(5)}`}
                  >
                    <b className="j-level" aria-hidden="true">
                      {index + 1}
                    </b>
                    <div className="j-words">
                      <small>
                        {j.lift.floor} {index + 1}
                      </small>
                      <h3>{text.title}</h3>
                      <p>{text.issuer}</p>
                      <div className="j-actions">
                        {href ? (
                          <LiquidLink
                            href={href}
                            external={newTab}
                            aria-label={`${j.lift.open}: ${text.title} ${newTab}`}
                          >
                            {j.lift.open}
                          </LiquidLink>
                        ) : (
                          <span className="j-meta">{t.credentials.unavailable}</span>
                        )}
                        {doc.verifyUrl ? (
                          <a
                            className="j-text"
                            href={doc.verifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${j.lift.verify}: ${text.title} ${newTab}`}
                          >
                            {j.lift.verify}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
          <nav className="j-buttons" aria-label={t.credentials.tableCaption}>
            <a href="#aufzug" aria-label={j.stations.aufzug}>
              E
            </a>
            {DOCUMENTS.map((doc, index) => (
              <a
                key={doc.id}
                href={`#etage-${index + 1}`}
                aria-label={`${j.lift.floor} ${index + 1}: ${t.credentials.documents[doc.id].title}`}
              >
                {index + 1}
              </a>
            ))}
          </nav>
        </div>
      </Track>

      <Passage scene="to-door" stops={[TIMES.tuer - 3, TIMES.tuer]} length={340} tone="day" />

      <Track
        id="tuer"
        stops={[TIMES.tuer, TIMES.tisch - 4]}
        length={360}
        rest={0.3}
        tone="day"
        label={j.stations.tuer}
      >
        <Plate image={door}>
          <div className="j-pane" data-on="0.05,0.8">
            <span data-steam="" hidden>
              <Image src={steam} alt="" sizes="60vw" loading="eager" />
            </span>
            <canvas data-glass="" aria-hidden="true" />
          </div>
        </Plate>
        <i className="j-flip" data-on="0.4,1" aria-hidden="true" />
        <div className="j-profile j-left" data-on="0.02,0.8">
          <div className="j-person">
            <Portrait t={t.hero.portrait} size={120} />
            <h2>{j.door.title}</h2>
          </div>
          <p>{flow(t.profile.intro)}</p>
          <p>{renderInline(t.profile.focus.text)}</p>
          <div className="j-actions">
            <Sheet
              label={t.profile.focus.button}
              title={t.profile.focus.dialog.title}
              close={close}
              look="quiet"
            >
              <p>{renderInline(t.profile.focus.lead)}</p>
              <RichText blocks={t.profile.focus.dialog.body} />
            </Sheet>
          </div>
        </div>
        <div className="j-profile j-right" data-on="0.02,0.8">
          <dl>
            {t.profile.facts.items.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <h3>{j.door.strengths}</h3>
          <ul>
            {t.profile.strengths.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </Track>

      <Passage scene="to-table" stops={[TIMES.tisch - 4, TIMES.tisch]} length={330} tone="day" />

      <Track id="tisch" length={200} rest={1} tone="day" label={j.stations.tisch}>
        <Plate image={table} />
        <div className="j-table" data-on="0.3,2">
          <h2>{j.table.title}</h2>
          <p>{j.table.text}</p>
          <div className="j-actions">
            <LiquidLink href={`mailto:${CONTACT.email}`}>{j.table.invite}</LiquidLink>
            {cv ? (
              <LiquidLink href={cv} external={newTab} quiet>
                {j.brief.cv}
              </LiquidLink>
            ) : null}
          </div>
          <ul className="j-contact">
            <li>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li>
              <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>
            </li>
            <li>
              <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn<span className="sr-only"> {newTab}</span>
              </a>
            </li>
            <li>
              <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
                GitHub<span className="sr-only"> {newTab}</span>
              </a>
            </li>
            <li>
              <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
                Portfolio<span className="sr-only"> {newTab}</span>
              </a>
            </li>
          </ul>
        </div>
        <footer className="j-foot" data-on="0.4,2">
          <a href="#halle">{j.table.again}</a>
          <Link href={`/${locale}/impressum`}>{t.footer.imprint}</Link>
          <Link href={`/${locale}/datenschutz`}>{t.footer.privacy}</Link>
        </footer>
      </Track>
    </>
  );
}
