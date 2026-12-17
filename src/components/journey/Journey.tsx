import { STATIONS, TIMES, getJourney } from "@/content/journey";
import type { Dictionary } from "@/content/types";
import { clockText } from "@/journey/math";
import { cvUrl } from "@/lib/docs";
import { otherLocale, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "../LanguageSwitch";
import { Arrival } from "./Arrival";
import { Departure } from "./Departure";
import { FilmScreen } from "./FilmScreen";
import { JourneyMotion } from "./JourneyMotion";
import { LiquidLink } from "./Liquid";
import { Ride } from "./Ride";
import { Sheet } from "./Sheet";

/** The application as a journey: from the tyre factory at 05:11 to the employer's table at 09:00. */
export function Journey({ t, locale }: { t: Dictionary; locale: Locale }) {
  const j = getJourney(locale);
  const other = otherLocale(locale);
  const cv = cvUrl();
  return (
    <div className="journey" data-tone="night">
      <a className="j-skip" href="#bahnsteig">
        {t.ui.skip}
      </a>
      <svg className="j-filters" width="0" height="0" aria-hidden="true">
        <filter
          id="j-goo"
          x="-20%"
          y="-60%"
          width="140%"
          height="220%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="soft" />
          <feColorMatrix in="soft" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      <header className="j-head">
        <a className="j-name" href="#halle">
          Steven Cleveland
        </a>
        <nav aria-label={t.ui.mainNav}>
          <Sheet
            label={j.timetable.button}
            title={j.timetable.title}
            close={j.timetable.close}
            look="text"
          >
            <ol className="j-timetable" data-timetable="">
              {STATIONS.map((id) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    <time>{clockText(TIMES[id])}</time>
                    {j.stations[id]}
                  </a>
                </li>
              ))}
            </ol>
          </Sheet>
          <LanguageSwitch
            href={`/${other}/journey`}
            label={j.langSwitch}
            ariaLabel={t.ui.langSwitchAria}
            hrefLang={other}
          />
          <Sheet label={j.brief.button} title={j.brief.title} close={j.timetable.close}>
            <ul className="j-brief">
              {j.brief.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {cv ? (
              <LiquidLink href={cv} external={t.ui.newTab}>
                {j.brief.cv}
              </LiquidLink>
            ) : null}
          </Sheet>
        </nav>
      </header>
      <p className="j-dial" aria-hidden="true" data-clock-face="">
        {clockText(TIMES.halle)}
      </p>
      <FilmScreen />
      <main id="inhalt">
        <Departure t={t} j={j} />
        <Ride t={t} j={j} />
        <Arrival t={t} j={j} locale={locale} />
      </main>
      <JourneyMotion />
    </div>
  );
}
