import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import door from "@/assets/journey/door.jpg";
import steam from "@/assets/journey/door-steam.jpg";
import facade from "@/assets/journey/facade.jpg";
import lift from "@/assets/journey/lift.webp";
import outlook from "@/assets/journey/outlook.jpg";
import table from "@/assets/journey/table.jpg";
import tunnel from "@/assets/journey/window-tunnel.jpg";
import { CONTACT } from "@/content/contact";
import { DOCUMENTS } from "@/content/documents";
import { TIMES, type JourneyText } from "@/content/journey";
import { PORTFOLIO_URL } from "@/content/projects";
import type { Dictionary } from "@/content/types";
import { cvUrl, documentUrl } from "@/lib/docs";
import type { Locale } from "@/lib/i18n";
import { flow, renderInline } from "@/lib/inline";
import { Portrait } from "../Portrait";
import { RichText } from "../RichText";
import { CareerDetails } from "./Departure";
import { LiquidLink } from "./Liquid";
import { Sheet } from "./Sheet";
import { PLATE_SIZES, Passage, Plate, Track } from "./Stage";
import { LayerSwitch } from "./Switches";

/** Windows of the facade as shares of the picture: 12 columns and 5 rows. */
const WINDOW = { left: 0.0245, column: 0.08132, width: 0.0572, height: 0.117 };
const ROWS = [0.0462, 0.1938, 0.3413, 0.4871, 0.632];
/** Shop windows on the ground floor: left edge of each. */
const SHOPS = [0.0265, 0.1885, 0.6755, 0.8375];

export function Arrival({ t, j, locale }: { t: Dictionary; j: JourneyText; locale: Locale }) {
  const close = j.timetable.close;
  const newTab = t.ui.newTab;
  const skills = t.skills.groups.flatMap((group) => group.items);
  const languages = t.skills.groups.flatMap((group) => group.below?.items ?? []);
  const layersOf = (skill: string) =>
    t.skills.layers.items
      .filter((layer) => layer.tools.includes(skill))
      .map((layer) => layer.id)
      .join(" ");
  const voices = t.practice.voices.items.filter((item) => item.doc === "praxis");
  const practice = t.career.items.filter((item) => item.id === "praxisphase");
  const cv = cvUrl();
  const count = DOCUMENTS.length;
  const grades = t.credentials.gradeDialog;

  return (
    <>
      <Passage
        film="city"
        image={tunnel}
        stops={[TIMES.stadt - 4, TIMES.stadt]}
        length={400}
        range={[0.1, 0.87]}
      />

      <Track
        id="stadt"
        until="aufzug"
        length={800}
        over={0.3}
        rest={0.24}
        dial="small"
        label={j.stations.stadt}
      >
        <div className="j-facade">
          <Plate image={facade}>
            {SHOPS.map((left, index) => (
              <span
                key={left}
                className="j-shop"
                data-on={`${(0.14 + index * 0.08).toFixed(3)},1`}
                style={{ left: `${left * 100}%` }}
              />
            ))}
            <ul className="j-skills">
              {[...skills, ...languages].map((skill, index) => (
                <li
                  key={skill}
                  data-layers={layersOf(skill)}
                  style={
                    {
                      left: `${(WINDOW.left + (index % 12) * WINDOW.column) * 100}%`,
                      top: `${(ROWS[Math.floor(index / 12)] ?? 0) * 100}%`,
                      "--at": (0.57 + ((index * 17) % 46) * 0.0052).toFixed(4),
                    } as CSSProperties
                  }
                >
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </Plate>
        </div>
        <div className="j-copy j-practice">
          <h2 data-on="0.12,0.5">{j.city.practice}</h2>
          <ol>
            {t.practice.modules.map((module, index) => (
              <li
                key={module.tab}
                data-on={
                  [0.14, 0.22, 0.3, 0.38].map((at) => `${at},${(at + 0.08).toFixed(3)}`)[index]
                }
              >
                <h3>{module.title}</h3>
                <p>{module.text}</p>
                <p className="j-tech">{module.chips.join(", ")}</p>
              </li>
            ))}
            <li data-on="0.46,0.53" className="j-voices">
              {voices.map((voice) => (
                <figure key={voice.quote}>
                  <blockquote>{voice.quote}</blockquote>
                  <figcaption>{voice.source}</figcaption>
                </figure>
              ))}
            </li>
          </ol>
          <div className="j-actions" data-on="0.14,0.52">
            <Sheet label={j.ride.details} title={t.practice.title} close={close} look="quiet">
              {practice.map((item) => (
                <CareerDetails key={item.id} item={item} />
              ))}
            </Sheet>
          </div>
        </div>
        <div className="j-lit" data-on="0.62,0.985">
          <h2>{j.city.skills}</h2>
          <LayerSwitch
            label={j.city.layers}
            all={j.city.all}
            layers={t.skills.layers.items.map(({ id, name }) => ({ id, name }))}
          />
        </div>
      </Track>

      <Track
        id="aufzug"
        until="tuer"
        length={900}
        over={0.6}
        rest={0.12}
        dial="small"
        tone="day"
        label={j.stations.aufzug}
      >
        <div className="j-outlook">
          <Image src={outlook} alt="" fill sizes="100vw" />
        </div>
        <div className="j-carriage j-cabin">
          <Image src={lift} alt="" fill sizes={PLATE_SIZES} />
        </div>
        <div className="j-copy j-top">
          <h2>{j.lift.title}</h2>
          <p>{j.lift.text}</p>
          <div className="j-actions">
            <Sheet
              label={t.credentials.gradeButton}
              title={grades.title}
              close={close}
              look="quiet"
            >
              <table className="j-grades">
                <thead>
                  <tr>
                    <th scope="col">{grades.fieldCol}</th>
                    <th scope="col">{grades.gradeCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {t.credentials.fields.map((field) => (
                    <tr key={field.name}>
                      <th scope="row">{field.name}</th>
                      <td>{field.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Sheet>
          </div>
        </div>
        <ol className="j-floors">
          {DOCUMENTS.map((doc, index) => {
            const text = t.credentials.documents[doc.id];
            const href = documentUrl(doc.file);
            const way = 0.9 / count;
            const from = 0.06 + index * way;
            return (
              <li
                key={doc.id}
                id={`etage-${index + 1}`}
                data-q={`${(from - way * 0.35).toFixed(4)},${(from + way * 1.35).toFixed(4)}`}
                data-rest="0.5"
              >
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
              </li>
            );
          })}
        </ol>
        <nav className="j-buttons" aria-label={t.credentials.tableCaption}>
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
      </Track>

      <Track
        id="tuer"
        stops={[TIMES.tuer, TIMES.tisch - 4]}
        length={420}
        over={0.6}
        rest={0.4}
        dial="small"
        tone="day"
        label={j.stations.tuer}
      >
        <div className="j-zoom">
          <Plate image={door}>
            <div className="j-pane">
              <span data-steam="" hidden>
                <Image src={steam} alt="" sizes="60vw" loading="eager" />
              </span>
              <canvas data-glass="" aria-hidden="true" />
            </div>
          </Plate>
        </div>
        <div className="j-profile j-left" data-on="0,0.8">
          <div className="j-person">
            <Portrait t={t.hero.portrait} />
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
        <div className="j-profile j-right" data-on="0,0.8">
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

      <Passage
        film="table"
        image={door}
        stops={[TIMES.tisch - 4, TIMES.tisch]}
        length={380}
        range={[0.1, 0.86]}
        tone="day"
      />

      <Track id="tisch" length={230} over={0.3} rest={1} tone="day" label={j.stations.tisch}>
        <div className="j-zoom">
          <Plate image={table} />
        </div>
        <div className="j-table">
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
        <footer className="j-foot">
          <a href="#halle">{j.table.again}</a>
          <Link href={`/${locale}/impressum`}>{t.footer.imprint}</Link>
          <Link href={`/${locale}/datenschutz`}>{t.footer.privacy}</Link>
        </footer>
      </Track>
    </>
  );
}
