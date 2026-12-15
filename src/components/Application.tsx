import type { Dictionary } from "@/content/types";
import { otherLocale, type Locale } from "@/lib/i18n";
import { fill } from "@/lib/inline";
import { Motion } from "@/motion/Motion";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Career } from "./sections/Career";
import { Contact } from "./sections/Contact";
import { Credentials } from "./sections/Credentials";
import { Hero } from "./sections/Hero";
import { Practice } from "./sections/Practice";
import { Profile } from "./sections/Profile";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Statement } from "./sections/Statement";
import { ToTop } from "./ToTop";
import type { Variant } from "./ui";
import { WorldGate } from "./WorldGate";
import { WorldStage } from "./WorldStage";

/**
 * The complete application (header, sections, footer); shared by /[lang] and the monitor.
 * The sections are grouped into five worlds (`data-world` 1 to 5, see WORLD_SECTIONS).
 */
export function Application({
  t,
  locale,
  variant,
}: {
  t: Dictionary;
  locale: Locale;
  variant: Variant;
}) {
  const other = otherLocale(locale);
  const worlds = t.worlds.items;
  // Worlds 2 to 5 open with a gate; the hero is the opening of world 1.
  const gate = (number: number) => {
    const world = worlds[number - 1];
    if (!world) return null;
    const kicker = fill(t.worlds.indicator, { n: number, total: worlds.length, name: world.name });
    return <WorldGate number={number} kicker={kicker} name={world.name} intro={world.intro} />;
  };
  return (
    <>
      <WorldStage variant={variant} />
      <Header
        text={t.ui}
        nav={t.nav}
        otherLocale={other}
        langHref={`/${other}`}
        variant={variant}
        worlds={{
          format: t.worlds.indicator,
          transition: t.worlds.transition,
          names: worlds.map((world) => world.name),
        }}
      />
      <main id="inhalt" tabIndex={-1}>
        <div className="world" data-world="1">
          <Hero t={t.hero} worlds={t.worlds} />
          <Statement t={t.statement} />
          <Career t={t.career} />
          <Credentials t={t.credentials} close={t.ui.close} />
        </div>
        <div className="world" data-world="2">
          {gate(2)}
          <Practice
            t={t.practice}
            newTab={t.ui.newTab}
            documents={t.credentials.documents}
            unavailable={t.profile.cv.unavailable}
          />
        </div>
        <div className="world" data-world="3">
          {gate(3)}
          <Projects
            t={t.projects}
            newTab={t.ui.newTab}
            close={t.ui.close}
            details={t.career.details}
          />
          <Skills t={t.skills} />
        </div>
        <div className="world" data-world="4">
          {gate(4)}
          <Profile t={t.profile} close={t.ui.close} newTab={t.ui.newTab} />
        </div>
        <div className="world" data-world="5">
          {gate(5)}
          <Contact t={t.contact} cv={t.profile.cv} newTab={t.ui.newTab} variant={variant} />
        </div>
      </main>
      <Footer t={t.footer} locale={locale} variant={variant} />
      <ToTop label={t.ui.toTop} />
      <Motion />
    </>
  );
}
