import type { Locale } from "@/lib/i18n";
import type { CaseId } from "./types";

export type StationId =
  | "halle"
  | "presse"
  | "tor"
  | "strasse"
  | "bahnsteig"
  | CaseId
  | "stadt"
  | "aufzug"
  | "tuer"
  | "tisch";

/** Departure of every station in minutes after midnight; the clock runs between them. */
export const TIMES: Record<StationId, number> = {
  halle: 311,
  presse: 320,
  tor: 348,
  strasse: 370,
  bahnsteig: 402,
  "live-ticker": 422,
  touren: 434,
  agenten: 447,
  casecobra: 458,
  blockhaus: 466,
  vital: 474,
  bewerbung: 482,
  stadt: 492,
  aufzug: 518,
  tuer: 532,
  tisch: 540,
};

export const STATIONS = Object.keys(TIMES) as StationId[];

/** The projects that pass by the train window, in the order of the departure board. */
export const RIDE: readonly CaseId[] = [
  "live-ticker",
  "touren",
  "agenten",
  "casecobra",
  "blockhaus",
  "vital",
  "bewerbung",
];

interface RideText {
  /** Short name on the departure board. */
  board: string;
  title: string;
  text: string;
  tech: string;
}

export interface JourneyText {
  timetable: { button: string; title: string; close: string };
  brief: { button: string; title: string; items: string[]; cv: string };
  langSwitch: string;
  stations: Record<StationId, string>;
  hall: { title: string; lead: string; switch: string; hint: string; scroll: string };
  press: {
    title: string;
    text: string;
    layers: { part: string; period: string; role: string; place: string }[];
  };
  gate: { lines: string[]; more: string };
  road: {
    title: string;
    text: string;
    posts: string;
    grade: string;
    shapes: [big: string, small: string][];
  };
  /** `flaps`: the title in the letters of the board, which has room for 23 of them. */
  board: { title: string; flaps: string; hint: string };
  ride: {
    cases: Record<CaseId, RideText>;
    details: string;
    demo: string;
    visit: string;
    code: string;
    entry: { raw: string; clean: string; sample: string };
    release: { ask: string; done: string; undo: string };
    colours: { label: string; names: string[]; case: string };
    blinds: { light: string; dark: string };
    pixels: string;
    more: string;
    github: string;
  };
  city: { practice: string; skills: string; layers: string; all: string; languages: string };
  lift: { title: string; text: string; floor: string; open: string; verify: string };
  door: { title: string; strengths: string };
  table: { title: string; text: string; invite: string; again: string };
}

const de: JourneyText = {
  timetable: { button: "Fahrplan", title: "Fahrplan", close: "Schließen" },
  brief: {
    button: "Kurzfassung",
    title: "Das Wichtigste in 30 Sekunden",
    items: [
      "Junior Softwareentwickler und AI Engineer, ab sofort, Vollzeit",
      "Rhein-Main, hybrid oder remote",
      "Umschulung mit der Gesamtnote 1,3. Die IHK-Abschlussprüfung (AP2) steht noch aus.",
      "1.170 Stunden Praxis mit n8n, Schnittstellen und lokalen Sprachmodellen",
      "Über elf Jahre Produktion, Qualität und Teamkoordination bei Michelin",
    ],
    cv: "Lebenslauf (PDF)",
  },
  langSwitch: "EN",
  stations: {
    halle: "Licht an",
    presse: "Die Reifenpresse",
    tor: "Das Tor",
    strasse: "Die Landstraße",
    bahnsteig: "Der Bahnsteig",
    "live-ticker": "Live-Ticker",
    touren: "Touren-Automatisierung",
    agenten: "KI-Agenten",
    casecobra: "CaseCobra",
    blockhaus: "Bernd’s Blockhaus",
    vital: "Vital Movement Center",
    bewerbung: "Diese Bewerbung",
    stadt: "Die Stadt",
    aufzug: "Der Aufzug",
    tuer: "Die Glastür",
    tisch: "Der Tisch",
  },
  hall: {
    title: "Ich bin schon unterwegs zu Ihnen.",
    lead: "Steven Cleveland, Junior Softwareentwickler und AI Engineer.",
    switch: "Licht einschalten",
    hint: "Klicken Sie irgendwohin und machen Sie Licht.",
    scroll: "Scrollen Sie mich bis an Ihren Tisch.",
  },
  press: {
    title: "Hier habe ich gelernt, worauf es ankommt.",
    text: "Vier Schichten halten einen Reifen zusammen. Bei mir sind es vier Stationen.",
    layers: [
      {
        part: "Wulst",
        period: "2004 bis 2008",
        role: "Metallbauer",
        place: "Ausbildung, Fensterbau Hum",
      },
      {
        part: "Karkasse",
        period: "ab 2012",
        role: "Anlagenfahrer",
        place: "Michelin, Bad Kreuznach",
      },
      {
        part: "Stahlgürtel",
        period: "danach",
        role: "Teamkoordinator",
        place: "Michelin, Bad Kreuznach",
      },
      {
        part: "Lauffläche",
        period: "bis 2024",
        role: "Qualitätsbeauftragter",
        place: "Michelin, Bad Kreuznach",
      },
    ],
  },
  gate: {
    lines: [
      "Im Februar 2024 war Schluss in der Halle.",
      "Im März habe ich mit Java angefangen.",
      "Seitdem geht es nur noch nach vorn.",
    ],
    more: "Java-Akademie bei Triona",
  },
  road: {
    title: "Umschulung zum Fachinformatiker",
    text: "Zwölf Lernfelder liegen an dieser Straße. Sechsmal 1,0 und sechsmal 1,3.",
    posts: "Die zwölf Lernfelder mit Noten",
    grade: "Note",
    shapes: [
      ["1,3", "Gesamtnote"],
      ["1.170", "Stunden Praxis"],
      ["11+", "Jahre bei Michelin"],
    ],
  },
  board: {
    title: "Nächste Abfahrten: meine Projekte",
    flaps: "Abfahrt: meine Projekte",
    hint: "Wählen Sie ein Projekt oder scrollen Sie und fahren Sie mit.",
  },
  ride: {
    cases: {
      "live-ticker": {
        board: "Live-Ticker",
        title: "Der Live-Ticker, der sich selbst schreibt",
        text: "Zeiteinträge kommen als Freitext an. Mein Workflow prüft sie, ein lokales Sprachmodell formuliert sie sauber, und sie erscheinen im Ticker.",
        tech: "n8n, JavaScript, Ollama, MySQL",
      },
      touren: {
        board: "Touren-Automatik",
        title: "Kein Lkw soll leer fahren",
        text: "Für ein Transportunternehmen sucht meine Software passende Frachten entlang der Tour und rechnet den Umweg auf echten Straßen. Rund 2000 Tests sichern sie ab, entscheiden tut der Mensch.",
        tech: "Python, FastAPI, PostGIS, GraphHopper, Docker",
      },
      agenten: {
        board: "KI-Agenten",
        title: "Fünf Agenten warten auf Ihr Zeichen",
        text: "Analyse, Gestaltung, Umsetzung, Animation und Qualität arbeiten Hand in Hand. Aber ohne Freigabe geht bei mir nichts live.",
        tech: "Multi-Agent-Orchestrierung, Skills, Hooks, Node.js",
      },
      casecobra: {
        board: "CaseCobra",
        title: "Die Handyhülle, die man selbst gestaltet",
        text: "In diesem Shop lädt man sein Bild hoch, schiebt es an die richtige Stelle und sieht die fertige Hülle in 3D.",
        tech: "Next.js, TypeScript, PostgreSQL, Prisma, Three.js",
      },
      blockhaus: {
        board: "Bernd’s Blockhaus",
        title: "Eine Website wie eine Wanderhütte",
        text: "Mein eigener Entwurf für eine Gaststätte mit Ferienwohnungen: acht Seiten mit Speisekarte, Galerie und Anfrageformular.",
        tech: "React, TypeScript, Tailwind CSS, GSAP",
      },
      vital: {
        board: "Vital Movement",
        title: "Hell und dunkel, ganz ohne Framework",
        text: "Die Landingpage für ein Studio mit Taping, Training und Massagen. Reines HTML, CSS und JavaScript mit strikter Content Security Policy.",
        tech: "HTML, CSS, JavaScript, GitHub Pages",
      },
      bewerbung: {
        board: "Diese Bewerbung",
        title: "Und wer hat diese Fahrt gebaut?",
        text: "Ich. Mit eigener Scroll-Steuerung, ohne Animationsbibliothek und ohne Tracking. Was draußen vorbeizieht, ist der echte Code dieser Seite.",
        tech: "Next.js, React, TypeScript, Vitest, Playwright",
      },
    },
    details: "Mehr erfahren",
    demo: "Demo ansehen",
    visit: "Website besuchen",
    code: "Code",
    entry: {
      raw: "server neu gestartet wg update 45min danach lief alles wieder",
      clean: "Nach einem Update wurde der Server neu gestartet. Seitdem läuft alles wieder.",
      sample: "Beispiel mit erfundenen Daten",
    },
    release: { ask: "Freigeben", done: "Freigegeben, die Agenten arbeiten", undo: "Anhalten" },
    colours: {
      label: "Farbe der Hülle",
      names: ["Terrakotta", "Petrol", "Senf", "Weiß", "Violett"],
      case: "Ihr Bild",
    },
    blinds: { light: "Jalousien öffnen", dark: "Jalousien schließen" },
    pixels: "Fahren Sie mit der Maus über das Fenster. Ein Klick zeigt das ganze Projektbild.",
    more: "Das waren die großen Projekte. Alle weiteren finden Sie auf GitHub.",
    github: "Mehr Projekte auf GitHub",
  },
  city: {
    practice: "1.170 Stunden Praxis im Betrieb",
    skills: "Jedes Licht ist etwas, das ich kann.",
    layers: "Licht anschalten für",
    all: "Alles",
    languages: "Sprachen",
  },
  lift: {
    title: "Nach oben geht es mit Nachweisen.",
    text: "Auf jeder Etage liegt ein Dokument im Original.",
    floor: "Etage",
    open: "PDF öffnen",
    verify: "Echtheit prüfen",
  },
  door: { title: "Kurz bevor ich anklopfe.", strengths: "Das bringe ich mit" },
  table: {
    title: "Um neun sitze ich gern an Ihrem Tisch.",
    text: "Erzählen Sie mir, was Sie vorhaben. Ich freue mich darauf, Sie persönlich kennenzulernen.",
    invite: "Gespräch vereinbaren",
    again: "Noch einmal von vorn",
  },
};

const en: JourneyText = {
  timetable: { button: "Timetable", title: "Timetable", close: "Close" },
  brief: {
    button: "In short",
    title: "The essentials in 30 seconds",
    items: [
      "Junior software developer and AI engineer, available now, full time",
      "Rhine-Main area, hybrid or remote",
      "Retraining completed with an overall grade of 1.3 (very good). The final IHK exam (AP2) is still ahead.",
      "1,170 hours of practice with n8n, APIs and local language models",
      "More than eleven years of production, quality and team coordination at Michelin",
    ],
    cv: "CV (PDF, German)",
  },
  langSwitch: "DE",
  stations: {
    halle: "Lights on",
    presse: "The tyre press",
    tor: "The gate",
    strasse: "The road",
    bahnsteig: "The platform",
    "live-ticker": "Live ticker",
    touren: "Tour automation",
    agenten: "AI agents",
    casecobra: "CaseCobra",
    blockhaus: "Bernd’s Blockhaus",
    vital: "Vital Movement Center",
    bewerbung: "This application",
    stadt: "The city",
    aufzug: "The lift",
    tuer: "The glass door",
    tisch: "The table",
  },
  hall: {
    title: "I am already on my way to you.",
    lead: "Steven Cleveland, junior software developer and AI engineer.",
    switch: "Switch on the light",
    hint: "Click anywhere and switch on the light.",
    scroll: "Scroll me all the way to your table.",
  },
  press: {
    title: "This is where I learned what matters.",
    text: "Four layers hold a tyre together. For me it is four stations.",
    layers: [
      {
        part: "Bead",
        period: "2004 to 2008",
        role: "Metalworker",
        place: "Apprenticeship, Fensterbau Hum",
      },
      {
        part: "Carcass",
        period: "from 2012",
        role: "Machine operator",
        place: "Michelin, Bad Kreuznach",
      },
      {
        part: "Steel belt",
        period: "after that",
        role: "Team coordinator",
        place: "Michelin, Bad Kreuznach",
      },
      {
        part: "Tread",
        period: "until 2024",
        role: "Quality officer",
        place: "Michelin, Bad Kreuznach",
      },
    ],
  },
  gate: {
    lines: [
      "In February 2024 I left the factory floor.",
      "In March I started with Java.",
      "It has been straight ahead ever since.",
    ],
    more: "Java academy at Triona",
  },
  road: {
    title: "Retraining as a software developer",
    text: "Twelve subjects line this road. Six times 1.0 and six times 1.3, where 1.0 is the best grade.",
    posts: "The twelve subjects with grades",
    grade: "Grade",
    shapes: [
      ["1.3", "Overall grade"],
      ["1,170", "Hours of practice"],
      ["11+", "Years at Michelin"],
    ],
  },
  board: {
    title: "Next departures: my projects",
    flaps: "Departures: my projects",
    hint: "Choose a project, or scroll and come along.",
  },
  ride: {
    cases: {
      "live-ticker": {
        board: "Live ticker",
        title: "The live ticker that writes itself",
        text: "Time entries arrive as free text. My workflow checks them, a local language model words them properly, and they appear in the ticker.",
        tech: "n8n, JavaScript, Ollama, MySQL",
      },
      touren: {
        board: "Tour automation",
        title: "No truck should drive empty",
        text: "For a transport company my software finds matching freight along the tour and works out the detour on real roads. Around 2,000 tests back it up, and a person decides.",
        tech: "Python, FastAPI, PostGIS, GraphHopper, Docker",
      },
      agenten: {
        board: "AI agents",
        title: "Five agents are waiting for your signal",
        text: "Analysis, design, implementation, animation and quality work hand in hand. But nothing of mine goes live without approval.",
        tech: "Multi-agent orchestration, skills, hooks, Node.js",
      },
      casecobra: {
        board: "CaseCobra",
        title: "The phone case you design yourself",
        text: "In this shop you upload a picture, move it into place and see the finished case in 3D.",
        tech: "Next.js, TypeScript, PostgreSQL, Prisma, Three.js",
      },
      blockhaus: {
        board: "Bernd’s Blockhaus",
        title: "A website like a hiking lodge",
        text: "My own design for an inn with holiday flats: eight pages with menu, gallery and enquiry form.",
        tech: "React, TypeScript, Tailwind CSS, GSAP",
      },
      vital: {
        board: "Vital Movement",
        title: "Light and dark, without any framework",
        text: "The landing page of a studio for taping, training and massage. Plain HTML, CSS and JavaScript with a strict content security policy.",
        tech: "HTML, CSS, JavaScript, GitHub Pages",
      },
      bewerbung: {
        board: "This application",
        title: "And who built this ride?",
        text: "I did. With my own scroll engine, without an animation library and without tracking. What passes by outside is the real code of this page.",
        tech: "Next.js, React, TypeScript, Vitest, Playwright",
      },
    },
    details: "Learn more",
    demo: "See the demo",
    visit: "Visit the website",
    code: "Code",
    entry: {
      raw: "server restarted bc of update 45min everything fine again after",
      clean: "The server was restarted after an update. Everything has been running again since.",
      sample: "Example with made-up data",
    },
    release: { ask: "Approve", done: "Approved, the agents are working", undo: "Stop" },
    colours: {
      label: "Colour of the case",
      names: ["Terracotta", "Petrol", "Mustard", "White", "Violet"],
      case: "Your picture",
    },
    blinds: { light: "Open the blinds", dark: "Close the blinds" },
    pixels: "Move the mouse across the window. A click shows the whole project picture.",
    more: "Those were the big projects. You will find all the others on GitHub.",
    github: "More projects on GitHub",
  },
  city: {
    practice: "1,170 hours of practice in a company",
    skills: "Every light is something I can do.",
    layers: "Switch on the lights for",
    all: "Everything",
    languages: "Languages",
  },
  lift: {
    title: "The way up is paved with proof.",
    text: "Every floor holds one document in the original.",
    floor: "Floor",
    open: "Open PDF",
    verify: "Verify",
  },
  door: { title: "Just before I knock.", strengths: "What I bring along" },
  table: {
    title: "At nine I would love to sit at your table.",
    text: "Tell me what you are planning. I look forward to meeting you in person.",
    invite: "Arrange a meeting",
    again: "Once more from the start",
  },
};

const TEXTS: Record<Locale, JourneyText> = { de, en };

export const getJourney = (locale: Locale) => TEXTS[locale];

/** Skills whose names are too long for the notes in the windows of the city, in both languages. */
const NOTES: Record<string, string> = {
  JavaScript: "JS",
  TypeScript: "TS",
  "CSS / SASS": "CSS",
  "Tailwind CSS": "Tailwind",
  "Agentic Coding": "Agentic",
  "Agentic coding": "Agentic",
  "KI-Agent-Workflows": "KI-Agents",
  "AI agent workflows": "AI agents",
  "Agenten-Orchestrierung": "Multi-Agent",
  "Agent orchestration": "Multi-agent",
  "LLM-Integration": "LLM",
  "LLM integration": "LLM",
  "Lokale LLMs · Ollama": "Ollama",
  "Local LLMs · Ollama": "Ollama",
  "JavaScript-Code-Nodes": "JS-Nodes",
  "JavaScript code nodes": "JS nodes",
  "JSON-Verarbeitung": "JSON",
  "JSON processing": "JSON",
  "API-Integration": "API",
  "API integration": "API",
  "Output-Validierung": "Output-Check",
  "Output validation": "Output check",
  Fehlerbehandlung: "try / catch",
  "Error handling": "try / catch",
  "Open WebUI": "WebUI",
  Objektorientierung: "OOP",
  "Object-oriented programming": "OOP",
  PostgreSQL: "Postgres",
  "SQLAlchemy · Alembic": "SQL\u200bAlchemy",
  "Firebase / Firestore": "Firebase",
  Schnittstellen: "Schnitt\u00adstellen",
  Versionsverwaltung: "Git",
  "Version control": "Git",
  "GitHub Actions (CI)": "GitHub Actions",
  Modultests: "Unit-Tests",
  "Unit testing": "Unit tests",
  "SAP S/4HANA": "SAP",
  "MS Office": "Office",
  "Deutsch · C2": "DE C2",
  "German · C2": "DE C2",
  "Englisch · B2": "EN B2",
  "English · B2": "EN B2",
};

/** Short form of a skill for a small note; its full name stands in the list behind "more". */
export const noteFor = (skill: string): string => NOTES[skill] ?? skill;
