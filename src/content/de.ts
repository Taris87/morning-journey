import type { Dictionary } from "./types";

export const de: Dictionary = {
  meta: {
    title: "Steven Cleveland | Softwareentwicklung & AI Engineering",
    description:
      "Digitale Bewerbung von Steven Cleveland für Softwareentwicklung, AI Engineering und KI-Automatisierung.",
    ogLocale: "de_DE",
  },
  ui: {
    skip: "Direkt zum Inhalt springen",
    mainNav: "Hauptnavigation",
    brandAria: "steven.cleveland, zum Seitenanfang",
    toTop: "Nach oben",
    newTab: "(öffnet in neuem Tab)",
    close: "Schließen",
    langSwitch: "EN",
    langSwitchAria: "Switch to English",
    themeToDark: "Dunkles Farbschema aktivieren",
    themeToLight: "Helles Farbschema aktivieren",
    monitorFull: "Monitor-Startseite",
    monitorShort: "Monitor",
    monitorAria: "Zur Monitor-Startseite wechseln",
  },
  nav: {
    projekte: "Projekte",
    praxis: "Praxis",
    profil: "Profil",
    weg: "Werdegang",
    kenntnisse: "Kenntnisse",
    nachweise: "Nachweise",
    kontakt: "Kontakt",
  },
  worlds: {
    barAria: "Die fünf Welten",
    indicator: "Welt {n} von {total} · {name}",
    transition: "Welt {from} → {to} · {fromName} → {toName}",
    scrollHint: "Weiter scrollen",
    items: [
      {
        id: "lernen",
        name: "Lernen",
        intro:
          "Woher ich komme: über elf Jahre Produktion und Qualität, dann die Umschulung mit der Gesamtnote 1,3.",
      },
      {
        id: "anwenden",
        name: "Anwenden",
        intro:
          "1.170 Stunden Praxis mit n8n, lokalen Sprachmodellen und Schnittstellen. Und was Arbeitgeber über mich schreiben.",
      },
      {
        id: "bauen",
        name: "Bauen",
        intro:
          "Vom Kundenprojekt bis zu dieser Bewerbung. Mit den Werkzeugen, die dahinterstecken.",
      },
      {
        id: "bewerben",
        name: "Bewerben",
        intro: "Wer ich bin, was ich mitbringe und wann ich starten kann.",
      },
      {
        id: "job",
        name: "Job",
        intro: "Der nächste Schritt liegt bei Ihnen: ein Gespräch.",
      },
    ],
  },
  hero: {
    whoTitle: "Digitale Bewerbung",
    whoSub: "Softwareentwicklung & AI Engineering",
    portrait: {
      alt: "Porträt von Steven Cleveland",
      open: "Porträt von Steven Cleveland vergrößern",
      close: "Foto schließen",
    },
    leadStrong: "Junior Softwareentwickler & AI Engineer",
    leadRest:
      " mit Schwerpunkt KI-Integration und Prozessautomatisierung. Scrollen Sie durch fünf Welten und begleiten Sie mich vom Lernen über die Praxis bis in Ihr Team.",
    status: [
      { text: "Umschulung abgeschlossen" },
      { text: "Gesamtnote 1,3" },
      { text: "IHK-Abschlussprüfung (AP2) noch ausstehend", waiting: true },
    ],
    ctaPrimary: "Zu den Projekten",
    ctaSecondary: "Kontakt aufnehmen",
    workflow: {
      name: "bewerbung.workflow",
      context: "Lernen → Job",
      badge: "läuft · Schritt 04 von 06",
      srDescription:
        "Ablaufgrafik des Bewerbungswegs in sechs Schritten: Lernen (Umschulung, Gesamtnote 1,3), Anwenden (Praxisphase, 1.170 Stunden), Bauen (Projekte), Bewerben (diese Bewerbung, hier stehen Sie gerade), Gespräch und Job (noch offen).",
      nodes: [
        {
          label: "Lernen",
          title: "Umschulung",
          sub: "Anwendungs­entwicklung · Gesamtnote 1,3",
        },
        { label: "Anwenden", title: "Praxisphase", sub: "1.170 h · KI-Workflows im Betrieb" },
        { label: "Bauen", title: "Projekte", sub: "Python · TypeScript · n8n" },
        { label: "Bewerben", title: "Diese Bewerbung", sub: "Sie sind hier", state: "current" },
        { label: "Gespräch", title: "Kennenlernen", sub: "Ihre Fragen, meine Antworten" },
        { label: "Job", title: "Ihr Team", sub: "offen · wartet auf Ihr Signal", state: "open" },
      ],
      chips: ["Python", "TypeScript", "Next.js", "n8n", "PostgreSQL", "KI-Agenten"],
    },
  },
  statement: {
    aria: "Kurz gesagt",
    kicker: "// kurz gesagt",
    text: "Über elf Jahre *Produktion* und *Qualität*. Umschulung mit der Gesamtnote *1,3*. Heute verbinde ich Software, APIs und *lokale Sprachmodelle* zu durchgängigen *Automatisierungen*.",
  },
  projects: {
    path: "projekte",
    title: "Was ich gebaut habe.",
    intro:
      "Zu jedem Projekt erzähle ich kurz, worum es ging, wie ich es gelöst habe und womit. Wo es geht, können Sie die Demo ausprobieren und in den Code schauen.",
    filterAria: "Projekte filtern",
    filters: {
      all: "alle",
      praxis: "praxis",
      fullstack: "full-stack",
      ki: "ki-systeme",
      web: "websites",
      lern: "lernprojekte",
      exp: "experimente",
    },
    shown: "{n} Projekte angezeigt",
    note: "Neben den Kundenprojekten zeige ich hier eigene Entwicklungen, Entwürfe und Lernprojekte.",
    more: "mehr …",
    liveDemo: "Live-Demo",
    sourceCode: "Quellcode",
    cases: {
      "live-ticker": {
        cid: "Kundenprojekt · Praxisphase",
        title: "Automatischer Live-Ticker aus Zeiteinträgen",
        teaser:
          "Zeiteinträge werden automatisch geprüft, klar formuliert und im Live-Ticker angezeigt.",
        imageAlt:
          "Ablauf in n8n: vom Webhook über die Prüfung, den KI-Agenten und den JSON-Validator bis zur Datenbank und zum Live-Ticker",
        definitions: [
          { term: "Rolle", value: "Eigenständig geplant und gebaut" },
          {
            term: "Aufgabe",
            value:
              "Zeiteinträge kamen als Freitext und wurden von Hand weiterverarbeitet. Das sollte automatisch laufen.",
          },
          {
            term: "Ablauf",
            value:
              "Die Zeiterfassung schickt jeden Eintrag per Webhook an meinen Workflow. Dort wird er geprüft, und ein lokales Sprachmodell macht aus dem Rohtext einen sachlichen Satz. Original und neue Fassung werden gespeichert und gehen an den Live-Ticker. Läuft etwas schief, stoppt der Workflow und schickt eine Warn-Mail.",
          },
          {
            term: "Einblick",
            value:
              "Auf der Demo-Seite können Sie den Workflow Schritt für Schritt ansehen, mit vier Szenarien und erfundenen Beispieldaten.",
          },
        ],
        stack: [
          "n8n",
          "Webhooks",
          "JavaScript",
          "JSON",
          "Ollama",
          "KI-Agent",
          "MySQL",
          "HTTP / API",
          "Error Handling",
        ],
      },
      touren: {
        cid: "Kundenprojekt · Logistik",
        title: "Touren-Automatisierung für ein Transport­unternehmen",
        teaser: "Findet passende Frachten entlang geplanter Touren und zeigt, welche sich lohnen.",
        imageAlt:
          "Planung für ein Testfahrzeug: links die Touren, in der Mitte die Karte mit Route und Suchgebieten, rechts passende Frachtangebote",
        definitions: [
          { term: "Rolle", value: "Konzept, Architektur und Umsetzung" },
          {
            term: "Aufgabe",
            value:
              "Fahrzeuge sollen möglichst nicht leer fahren. Das System sucht deshalb zu jeder Tour passende Zusatzfrachten: für die Rückfahrt, unterwegs oder zwischen zwei Aufträgen. Hat ein Fahrzeug noch keine Tour, sucht es rund um den Standort.",
          },
          {
            term: "Ablauf",
            value:
              "Eine Geodatenbank prüft, ob Lade- und Entladeort nah an der Route und in Fahrtrichtung liegen. Danach berechnet ein eigener Routing-Dienst den Umweg und die Zeiten auf echten Straßen. Was bei Gewicht, Ladefläche oder Aufbau nicht passt, fällt sofort raus. Der Rest wird nach geschätztem Überschuss sortiert.",
          },
          {
            term: "Planung",
            value:
              "Eine Zeitleiste zeigt die ganze Woche aller Fahrzeuge mit Touren, Puffern und Lücken. Passende Vorschläge erscheinen gestrichelt im Plan, und die Karte zeigt die Route vorher und nachher. Für Fahrer habe ich eine eigene Handy-Ansicht gebaut, in der sie ihre Tour sehen und Stopps bestätigen können.",
          },
          {
            term: "Grundsatz",
            value:
              "Die Software rechnet, der Mensch entscheidet. Sie arbeitet mit festen Regeln statt KI, damit jeder Vorschlag nachvollziehbar bleibt. Gebucht wird nichts von allein, und jede Entscheidung wird protokolliert.",
          },
          {
            term: "Qualität",
            value:
              "Rund 2000 Tests sichern die Web-App ab. Bei jeder Änderung prüft die CI Typen, Modulgrenzen und mindestens 85 % Testabdeckung, in den wichtigsten Modulen jeden einzelnen Zweig. Anmeldung und Rechte prüft der Server.",
          },
          {
            term: "Stand",
            value:
              "Suche, Planung und Web-App sind abgenommen. Die echte Frachtbörse kommt dazu, sobald die Schnittstelle freigegeben ist. Bis dahin arbeitet das System mit Testangeboten. Auf GitHub finden Sie eine Fassung mit erfundenen Daten.",
          },
        ],
        stack: [
          "Python 3.12",
          "FastAPI",
          "PostgreSQL",
          "PostGIS",
          "SQLAlchemy",
          "Alembic",
          "GraphHopper",
          "MapLibre GL JS",
          "Jinja2",
          "Docker Compose",
          "pytest",
          "mypy (strict)",
          "GitHub Actions",
        ],
      },
      agenten: {
        cid: "Eigenes Projekt · KI-Agenten",
        title: "KI-Agenten für Websites und Disposition",
        teaser:
          "Ein Team aus KI-Agenten für Websites und ein Assistent für die Disposition. Geprüft wird automatisch, entschieden von Menschen.",
        imageAlt:
          "Illustration: Fünf Roboter arbeiten an eigenen Aufgaben und sind mit einem leuchtenden Kern in der Mitte verbunden. Vorn steht ein freier Schreibtisch mit einem Knopf für die Freigabe",
        definitions: [
          { term: "Rolle", value: "Konzept und Umsetzung" },
          {
            term: "Websites",
            value:
              "Ein Orchestrator nimmt den Auftrag an und verteilt ihn an Agenten für Analyse, Gestaltung, Umsetzung, Animation und Qualität. Geht es um das Aussehen, bekomme ich erst drei Entwürfe. Gebaut wird, was ich auswähle.",
          },
          {
            term: "Absicherung",
            value:
              "Vor jedem Pull Request laufen Typprüfung, Lint, Tests und Build. Ist etwas rot, geht es nicht weiter. Riskante Git-Befehle sind gesperrt, und ohne meine Freigabe geht nichts live.",
          },
          {
            term: "Assistent",
            value:
              "Für die Disposition eines Transportunternehmens habe ich einen eigenen Assistenten gebaut. Er kennt die Regeln des Betriebs, bewertet Frachten, plant Touren, kalkuliert und schreibt Berichte. Die Entscheidung bleibt beim Menschen.",
          },
          {
            term: "Gedächtnis",
            value:
              "Beide Systeme merken sich Korrekturen und Wünsche und lesen sie vor jeder Aufgabe.",
          },
        ],
        stack: [
          "Multi-Agent-Orchestrierung",
          "Skills",
          "Hooks",
          "Node.js",
          "Markdown-Wissensbasis",
          "Git",
          "GitHub CLI",
        ],
      },
      casecobra: {
        cid: "Full-Stack · E-Commerce",
        title: "CaseCobra: Handyhüllen in 3D gestalten",
        teaser: "Eigenes Bild hochladen, Hülle gestalten und in 3D ansehen.",
        definitions: [
          {
            term: "Aufgabe",
            value: "Ein Online-Shop, in dem man seine Handyhülle selbst gestaltet.",
          },
          {
            term: "Umfang",
            value:
              "Man lädt ein Bild hoch, schiebt es an die richtige Stelle und wählt Modell und Material. Der Entwurf wird automatisch gespeichert und in 3D gezeigt.",
          },
        ],
        stack: [
          "Next.js 14",
          "TypeScript",
          "PostgreSQL",
          "Prisma",
          "Three.js",
          "Tailwind CSS",
          "Kinde Auth",
          "UploadThing",
        ],
        imageAlt: "Startseite von CaseCobra mit Handyhüllen-Vorschau",
      },
      blockhaus: {
        cid: "Website · Eigener Entwurf",
        title: "Bernd’s Blockhaus: Website für eine Gaststätte",
        teaser:
          "Eine Gaststätte im Look einer Wanderhütte, mit Speisekarte, Galerie und Anfrageformular.",
        definitions: [
          {
            term: "Aufgabe",
            value:
              "Ich habe die Website einer Gaststätte mit Ferienwohnungen und Hof komplett neu entworfen.",
          },
          {
            term: "Umfang",
            value:
              "Acht Seiten mit Speisekarte, Ferienwohnungen, Galerie und Anfrageformular. Alle Inhalte liegen an einer Stelle und lassen sich leicht ändern.",
          },
        ],
        stack: [
          "React",
          "TypeScript",
          "Vite",
          "Tailwind CSS 4",
          "React Router",
          "GSAP",
          "Playwright",
        ],
        imageAlt: "Startseite von Bernd’s Blockhaus mit Fotocollage",
      },
      vital: {
        cid: "Landingpage · Kundenprojekt",
        title: "Vital Movement Center: Landingpage",
        teaser:
          "Mit hellem und dunklem Modus, Infos zu jeder Leistung und strikter Content Security Policy.",
        definitions: [
          {
            term: "Aufgabe",
            value:
              "Eine Landingpage für ein Studio, das Kinesio-Taping, medizinisches Training und Wellness-Massagen anbietet.",
          },
          {
            term: "Umsetzung",
            value:
              "Reines HTML, CSS und JavaScript ohne Framework. Dazu heller und dunkler Modus, Pop-ups zu den Leistungen, Scroll-Animationen und eine strikte Content Security Policy.",
          },
        ],
        stack: ["HTML", "CSS", "JavaScript", "Content Security Policy", "GitHub Pages"],
        imageAlt: "Startseite von Vital Movement Center im dunklen Modus",
      },
      bewerbung: {
        cid: "Eigenes Projekt · Web-App",
        title: "Diese Bewerbung: eine Web-App in zwei Sprachen",
        teaser: "Fünf Welten auf einer Seite, mit eigener Scroll-Steuerung und ganz ohne Tracking.",
        definitions: [
          {
            term: "Aufgabe",
            value:
              "Ich wollte eine Bewerbung, die zeigt, was ich kann, statt es nur aufzuzählen. Werdegang, Nachweise und Projekte liegen an einem Ort, auf Deutsch und Englisch.",
          },
          {
            term: "Umsetzung",
            value:
              "Gebaut mit Next.js, React und TypeScript. Die Scroll-Steuerung habe ich ohne Animationsbibliothek umgesetzt. Am Computer startet die Seite auf einem Schreibtisch, von dort fährt die Kamera in den Monitor.",
          },
          {
            term: "Grundsätze",
            value:
              "Wer weniger Bewegung möchte, sieht sofort alles ohne Animation. Es gibt keine Cookies, kein Tracking und keine Skripte von Drittanbietern.",
          },
          {
            term: "Qualität",
            value:
              "Vor jeder Änderung laufen Typprüfung, Lint, Unit-Tests, Build und Browser-Tests mit Playwright durch.",
          },
        ],
        stack: [
          "Next.js 16",
          "React 19",
          "TypeScript (strict)",
          "Tailwind CSS 4",
          "Vitest",
          "Playwright",
        ],
        imageAlt: "Erste Welt der digitalen Bewerbung mit Name, Einleitung und Welten-Leiste",
      },
    },
    gallery: {
      hint: "Scrollen · die Galerie fährt seitwärts",
      progress: "Projekt {n} von {total}",
      srHint:
        "Die Projekte stehen nebeneinander. Mit der Tabulatortaste erreichen Sie jedes Projekt; es fährt dabei in die Mitte.",
    },
    agentFlow: {
      name: "website-projekt.flow",
      badge: "6 Schritte",
      steps: ["Auftrag", "Drei Entwürfe", "Wahl", "Umsetzung", "Prüfung", "Pull Request"],
    },
    liveTicker: {
      logBar: "ablauf.log",
      logSteps: "6 Schritte",
      log: [
        {
          title: "Webhook",
          text: "Empfängt neue Zeiteinträge; zum Testen starte ich ihn von Hand",
        },
        {
          title: "Validierung",
          text: "Bereitet die Daten auf, trennt Einträge und sortiert leere aus",
        },
        {
          title: "KI-Agent · Ollama",
          text: "Ein lokales Sprachmodell formuliert aus dem Rohtext einen klaren Satz",
        },
        {
          title: "JavaScript",
          text: "Mein Code prüft die Antwort der KI und führt die Daten zusammen",
        },
        {
          title: "MySQL · HTTP-API",
          text: "Speichert Original und neue Fassung und gibt beides weiter",
        },
        {
          title: "Live-Ticker",
          text: "Zeigt den fertigen Eintrag an und löst eine Benachrichtigung aus",
        },
      ],
      buttons: { tech: "So habe ich es gebaut", result: "Ergebnis", privacy: "Vertraulichkeit" },
      dialogs: {
        tech: {
          file: "details/live-ticker.md",
          kicker: "Kundenprojekt · Workflow",
          title: "So habe ich es gebaut",
          body: [
            { kind: "h", text: "Wenn etwas schiefgeht" },
            {
              kind: "p",
              label: "Fehler:",
              text: "Fehler der KI und Fehler der Datenbank fange ich getrennt ab. So läuft nichts unbemerkt falsch weiter.",
            },
            {
              kind: "p",
              label: "Benachrichtigung:",
              text: "Am Ende geht eine E-Mail raus, bei Erfolg genauso wie bei einem Fehler.",
            },
            { kind: "h", text: "Was ich umgesetzt habe" },
            {
              kind: "ul",
              items: [
                "Den kompletten Workflow geplant und gebaut, vom Eingang bis zur Anzeige im Live-Ticker.",
                "Die Logik in n8n aufgebaut, mit Verzweigungen, Prüfungen und eigenen Wegen für Fehler.",
                "Eigene Bausteine in JavaScript geschrieben, die die Daten verarbeiten und ordnen.",
                "Ein Sprachmodell mit Ollama lokal betrieben und über einen KI-Agenten eingebunden.",
                "Die KI so eingestellt, dass aus jedem Eintrag ein sachlicher Satz wird.",
                "Die MySQL-Datenbank und den Live-Ticker über HTTP angebunden.",
                "E-Mail-Benachrichtigungen für Erfolg und Fehler eingerichtet.",
                "Alles mit unterschiedlichen Eingaben getestet, auch die Wege für Fehler.",
              ],
            },
          ],
        },
        result: {
          file: "details/ergebnis.md",
          kicker: "Kundenprojekt · Workflow",
          title: "Ergebnis",
          body: [
            {
              kind: "p",
              label: "Das Ergebnis:",
              text: "Ich habe alle Anforderungen umgesetzt und die Entwicklungszeit reduziert. Beim Datenschutz habe ich mich bewusst für ein lokales Sprachmodell entschieden: Die Texte gehen an keinen externen KI-Anbieter. Der Workflow ist so aufgebaut, dass sich weitere Schritte einfach ergänzen lassen.",
            },
          ],
        },
        privacy: {
          file: "details/vertraulichkeit.md",
          kicker: "Kundenprojekt · Workflow",
          title: "Datenschutz und Vertraulichkeit",
          body: [
            {
              kind: "p",
              label: "Warum anonym?",
              text: "Das Projekt gehört einem Kunden. Deshalb nenne ich keine Namen und zeige keine internen Daten oder Original-Screenshots. Den Ablauf habe ich für diese Seite neu gezeichnet, damit Sie trotzdem sehen, wie der Workflow funktioniert.",
            },
          ],
        },
      },
    },
    minis: {
      vocabularytrainer: {
        title: "VocabularyTrainer",
        text: "Vokabeltrainer Deutsch/Englisch · React, Firebase",
      },
      quizapp: {
        title: "QuizApp",
        text: "Quiz mit Kategorien und eigenen Fragen · React, TypeScript",
      },
      myportfolio: { title: "MyPortfolio", text: "Meine Webprojekte vor der Umschulung" },
      pacman: { title: "Pac-Man OldSchool", text: "Browser-Spiel · JavaScript, HTML, CSS" },
      rechenapp: {
        title: "Rechen-App",
        text: "Kopfrechnen, das Schritt für Schritt schwerer wird",
      },
      iphone: {
        title: "iPhone-Animation",
        text: "Animiertes Interface mit Farbvarianten · HTML, CSS",
      },
    },
    miniLinks: { open: "öffnen", demo: "demo", code: "code" },
  },
  practice: {
    path: "praxis",
    title: "KI-Systeme integrieren und Prozesse automatisieren.",
    intro:
      "Daran habe ich in der Praxis gearbeitet, von KI-Workflows über lokale Sprachmodelle bis zu Java.",
    modules: [
      {
        tab: "workflows",
        tool: "n8n",
        title: "KI-Agenten und Workflows",
        text: "Ich habe Abläufe mit n8n geplant und gebaut, vom ersten Auslöser bis zum fertigen Ergebnis. Wo die Bausteine nicht reichten, habe ich sie mit JavaScript ergänzt.",
        chips: ["n8n", "JavaScript", "JSON", "APIs / Schnittstellen"],
      },
      {
        tab: "lokale-ki",
        tool: "docker",
        title: "Lokale KI-Umgebungen",
        text: "Im Team habe ich an lokalen KI-Lösungen mit Docker, Ollama und Open WebUI gearbeitet. Sie kamen bei Kunden zum Einsatz.",
        chips: ["Docker", "Ollama", "Open WebUI"],
      },
      {
        tab: "java",
        tool: "jdk 17/21",
        title: "Java und Software Engineering",
        text: "In der Java-Akademie von Triona habe ich Java intensiv gelernt, mit JDK 17 und 21 und den Grundlagen guter Softwareentwicklung.",
        chips: ["Java", "JDK 17/21"],
      },
      {
        tab: "web",
        tool: "github pages",
        title: "Webentwicklung und eigene Arbeiten",
        text: "Schon vor der Umschulung habe ich eigene Webprojekte gebaut. In meinem ersten Portfolio können Sie sie ansehen.",
        chips: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
        link: "Portfolio öffnen",
      },
    ],
    voices: {
      head: "// was arbeitgeber schreiben",
      note: "Wörtlich aus den Arbeitszeugnissen.",
      link: "Zeugnis",
      linkAria: "Zeugnis: {doc} als PDF öffnen (neuer Tab)",
      items: [
        {
          quote:
            "Aufgrund seiner fundierten Vorkenntnisse und seines hervorragenden Engagements eignete er sich in kürzester Zeit umfassende praktische Kenntnisse an und war für uns ein wertvoller Mitarbeiter.",
          source: "KEMWEB / robotspaceship · Praxisphase · 04/2026",
          doc: "praxis",
        },
        {
          quote:
            "Aufgrund seiner genauen Analysefähigkeit und seiner enormen Auffassungsgabe war er jederzeit in der Lage, auch schwierige Situationen sofort zutreffend zu erfassen und schnell gute Lösungen zu finden.",
          source: "Michelin · Arbeitszeugnis · 02/2024",
          doc: "michelin",
        },
        {
          quote:
            "Wir danken ihm für die stets hervorragende, produktive und anregende Zusammenarbeit und bedauern es sehr, ihn zu verlieren.",
          source: "KEMWEB / robotspaceship · Praxisphase · 04/2026",
          doc: "praxis",
        },
      ],
    },
  },
  profile: {
    path: "profil",
    title: "Software entwickeln. KI in Prozesse integrieren.",
    intro:
      "Ich entwickle Software und bringe KI dorthin, wo sie im Alltag hilft. Am meisten reizen mich Projekte, in denen Software, Schnittstellen und lokale Sprachmodelle zusammenspielen und am Ende jemand weniger Arbeit hat.",
    facts: {
      aria: "Eckdaten",
      items: [
        { label: "verfügbar", value: "ab sofort" },
        { label: "position", value: "Junior Softwareentwickler / AI Engineer" },
        { label: "region", value: "Rhein-Main · hybrid oder remote" },
        { label: "umfang", value: "Vollzeit" },
      ],
    },
    cv: {
      label: "Lebenslauf (PDF)",
      unavailable: "Das PDF wird noch bereitgestellt.",
    },
    metrics: [
      {
        label: "gesamtnote · umschulung",
        value: "1,3",
        from: "6,0",
        to: "1,0",
        width: "94%",
        text: "Gesamtnote der Umschulung · sehr gut",
      },
      {
        label: "praxisphase",
        value: "1.170",
        unit: "h",
        from: "09/2025",
        to: "04/2026",
        width: "100%",
        text: "Stunden betriebliche Praxisphase",
      },
      {
        label: "michelin",
        value: "11+",
        unit: "Jahre",
        from: "10/2012",
        to: "02/2024",
        width: "100%",
        text: "Berufserfahrung bei Michelin",
      },
    ],
    focus: {
      head: "// mein beruflicher schwerpunkt",
      lead: "Ich baue KI in bestehende Abläufe ein. In der Praxisphase habe ich zum Beispiel einen kompletten Workflow für einen Live-Ticker entwickelt, mit n8n, einem lokalen Sprachmodell, JavaScript und MySQL.",
      text: "Aus über elf Jahren in der Produktion bringe ich mit, was man nicht aus Tutorials lernt: sorgfältig zu sein, Verantwortung zu übernehmen und in einem Team zu arbeiten.",
      button: "Profil und Prüfungsstatus",
      dialog: {
        file: "details/profil.md",
        kicker: "Details",
        title: "Profil und Prüfungsstatus",
        body: [
          {
            kind: "p",
            label: "Profil:",
            text: "Mein Schwerpunkt liegt darauf, vorhandene KI-Modelle so in Software einzubauen, dass sie im Alltag funktionieren. Dazu gehören die Datenverarbeitung, die Schnittstellen und das Zusammenspiel der einzelnen Schritte.",
          },
          {
            kind: "p",
            label: "Prüfungsstatus:",
            text: "Die Umschulung bei COMCAVE.COLLEGE habe ich mit der Gesamtnote 1,3 abgeschlossen. Die IHK-Abschlussprüfung (AP2) steht noch aus.",
          },
        ],
      },
    },
    strengths: {
      head: "// was ich einbringe",
      items: [
        "Verantwortungsbewusstsein",
        "Teamfähigkeit",
        "Qualitätsorientierung",
        "Strukturiertes Arbeiten",
        "Lernbereitschaft",
        "Lösungsorientierung",
      ],
    },
  },
  career: {
    path: "werdegang",
    title: "Ein bewusster Schritt in die IT.",
    intro: "Vom Handwerk über die Produktion bis zur Softwareentwicklung.",
    details: "details",
    close: "schließen",
    partOfRetraining: "teil der umschulung",
    items: [
      {
        id: "praxisphase",
        period: "09/2025 – 04/2026",
        title: "Praxisphase Softwareentwicklung und KI-Automatisierung",
        place: "KEMWEB / robotspaceship · Mainz",
        teaser:
          "In einem Beratungshaus habe ich KI-Workflows mit n8n und JavaScript geplant und gebaut.",
        chips: ["n8n", "JavaScript", "JSON", "Docker", "Ollama", "Open WebUI"],
        branch: true,
        details: [
          {
            kind: "ul",
            items: [
              "KI-Workflows mit n8n geplant und gebaut.",
              "Mit JavaScript und JSON gearbeitet und externe Schnittstellen angebunden.",
              "Verschiedene Sprachmodelle getestet und ihre Ergebnisse verglichen.",
              "An Lösungen mit Docker, Ollama und Open WebUI mitgearbeitet.",
            ],
          },
        ],
      },
      {
        id: "umschulung",
        period: "08/2024 – 05/2026",
        title: "Umschulung zum Fachinformatiker für Anwendungsentwicklung",
        place: "COMCAVE.COLLEGE · Mainz",
        teaser: "Mit der Gesamtnote 1,3 abgeschlossen, dazu 1.170 Stunden Praxis im Betrieb.",
        chips: ["Java", "SQL", "Software Engineering", "Scrum"],
        details: [
          {
            kind: "ul",
            items: [
              "Abgeschlossen mit der Gesamtnote **sehr gut (1,3)**.",
              "1.170 Stunden Praxisphase im Betrieb.",
              "Schwerpunkte: prozedurale und objektorientierte Programmierung, Datenbanken und SQL, Netzwerktechnik, IT-Sicherheit und Datenschutz, Softwarequalität, Cloud-Konzepte und agiles Projektmanagement.",
            ],
          },
        ],
      },
      {
        id: "triona",
        period: "03/2024 – 05/2024",
        title: "Trainee Java-Softwareentwickler",
        place: "Triona GmbH · Mainz",
        teaser: "Java-Intensivkurs (JDK 17/21) und Grundlagen des Software-Engineerings.",
        chips: ["Java", "JDK 17/21", "Software Engineering"],
        details: [
          {
            kind: "ul",
            items: [
              "Java-Akademie mit Schwerpunkt Java Enterprise.",
              "Intensivkurs mit Java JDK 17/21, Grundlagen des Software-Engineerings und Fachkommunikation.",
            ],
          },
        ],
      },
      {
        id: "michelin",
        period: "10/2012 – 02/2024",
        title: "Anlagenfahrer · Teamkoordinator · Qualitätsbeauftragter",
        place: "Michelin · Bad Kreuznach",
        teaser: "Von der Maschine zum Teamkoordinator und Qualitätsbeauftragten.",
        chips: ["Produktion", "Qualitätsmanagement", "Teamkoordination"],
        old: true,
        details: [
          {
            kind: "ul",
            items: [
              "Angefangen habe ich als Anlagenfahrer an der Maschine.",
              "Später wurde ich Teamkoordinator und Qualitätsbeauftragter.",
              "Dabei habe ich gelernt, Abläufe im Blick zu behalten, Qualität zu sichern und ein Team zu koordinieren.",
            ],
          },
        ],
      },
      {
        id: "metallbauer",
        period: "09/2004 – 05/2008",
        title: "Metallbauer · Konstruktionstechnik",
        place: "Fensterbau Hum · Sommerloch",
        teaser: "Abgeschlossene Ausbildung im technischen und handwerklichen Bereich.",
        chips: [],
        old: true,
        details: [
          {
            kind: "p",
            text: "Abgeschlossene Berufsausbildung im technischen und handwerklichen Bereich. Abschlussnote: 3.",
          },
        ],
      },
    ],
    stage: {
      kicker: "// vom werk zum code",
      from: "Produktion & Qualität",
      to: "Software & KI",
      chapters: ["michelin", "umschulung", "praxisphase"],
    },
  },
  skills: {
    path: "kenntnisse",
    title: "Werkzeuge und Grundlagen.",
    intro:
      "Das habe ich in der Umschulung, im Betrieb und in eigenen Projekten gelernt und eingesetzt.",
    groups: [
      {
        head: "// programmierung + web",
        items: [
          "Java",
          "JavaScript",
          "TypeScript",
          "Python",
          "HTML5",
          "CSS / SASS",
          "React",
          "Next.js",
          "Tailwind CSS",
          "Node.js",
          "FastAPI",
          "Three.js",
        ],
      },
      {
        head: "// ai engineering + automatisierung",
        items: [
          "Agentic Coding",
          "KI-Agent-Workflows",
          "Agenten-Orchestrierung",
          "LLM-Integration",
          "Lokale LLMs · Ollama",
          "n8n",
          "JavaScript-Code-Nodes",
          "JSON-Verarbeitung",
          "API-Integration",
          "Output-Validierung",
          "Fehlerbehandlung",
          "Docker",
          "Open WebUI",
        ],
      },
      {
        head: "// softwareentwicklung + daten",
        items: [
          "Objektorientierung",
          "SQL",
          "PostgreSQL",
          "PostGIS",
          "MySQL",
          "Prisma",
          "SQLAlchemy · Alembic",
          "Firebase / Firestore",
          "Schnittstellen",
          "Versionsverwaltung",
          "GitHub Actions (CI)",
          "Modultests",
          "Vitest",
          "Playwright",
          "pytest",
          "Scrum",
        ],
      },
      {
        head: "// systeme + office",
        items: ["Linux", "SAP S/4HANA", "MS Office"],
        below: { head: "// sprachen", items: ["Deutsch · C2", "Englisch · B2"] },
      },
    ],
    layers: {
      aria: "Tech-Stack in drei Ebenen",
      items: [
        {
          id: "ui",
          name: "Oberfläche",
          sub: "Was Menschen sehen und bedienen",
          tools: [
            "HTML5",
            "CSS / SASS",
            "Tailwind CSS",
            "React",
            "Next.js",
            "Three.js",
            "Playwright",
          ],
        },
        {
          id: "logic",
          name: "Logik",
          sub: "Was prüft, rechnet und automatisiert",
          tools: [
            "JavaScript",
            "TypeScript",
            "Python",
            "Java",
            "Node.js",
            "FastAPI",
            "n8n",
            "Ollama",
            "Vitest",
          ],
        },
        {
          id: "data",
          name: "Daten",
          sub: "Was gespeichert und verknüpft wird",
          tools: ["SQL", "PostgreSQL", "PostGIS", "MySQL", "Prisma", "Firebase / Firestore"],
        },
      ],
    },
  },
  credentials: {
    path: "nachweise",
    title: "Nachweise und Ergebnisse.",
    intro:
      "Alle Zeugnisse und Zertifikate können Sie hier im Original öffnen. Die Zertifikate von Meta lassen sich direkt bei Coursera prüfen.",
    gradeHead: "// umschulung · anwendungsentwicklung",
    grade: "1,3",
    gradeLine1: "sehr gut · 12.08.2024 – 28.05.2026",
    gradeLine2: "1.170 Stunden betriebliche Praxisphase",
    gradeGridAria: "Noten der 12 Lernfelder",
    legendTop: "6 × 1,0",
    legendGood: "6 × 1,3",
    gradeButton: "Notenspiegel im Detail",
    gradeDialog: {
      file: "details/notenspiegel.md",
      kicker: "COMCAVE.COLLEGE · 2026",
      title: "Notenspiegel im Detail",
      fieldCol: "Lernfeld",
      gradeCol: "Note",
    },
    fields: [
      { name: "Allgemeine Betriebswirtschaftslehre", short: "BWL", grade: "1,0", top: true },
      {
        name: "Qualitätsmanagement, IT-Sicherheit und Datenschutz I",
        short: "IT-Sicherheit I",
        grade: "1,3",
        top: false,
      },
      { name: "Netzwerk- und Kommunikationstechnik", short: "Netzwerke", grade: "1,3", top: false },
      { name: "Systemtechnik I", short: "Systemtechnik", grade: "1,0", top: true },
      {
        name: "Leistungserbringung / Kundenbeziehungsmanagement",
        short: "Kundenmanagement",
        grade: "1,3",
        top: false,
      },
      {
        name: "Prozedurale und objektorientierte Programmierung",
        short: "Programmierung",
        grade: "1,3",
        top: false,
      },
      { name: "Technisches Englisch", short: "Englisch", grade: "1,3", top: false },
      { name: "Datenbanken", short: "Datenbanken", grade: "1,0", top: true },
      {
        name: "Qualitätsmanagement, IT-Sicherheit und Datenschutz II",
        short: "IT-Sicherheit II",
        grade: "1,3",
        top: false,
      },
      { name: "Fachspezifisches Modul I", short: "Fachmodul I", grade: "1,0", top: true },
      {
        name: "Fachrichtungsübergreifendes Modul II",
        short: "Übergreifend II",
        grade: "1,0",
        top: true,
      },
      { name: "Fachspezifisches Modul II", short: "Fachmodul II", grade: "1,0", top: true },
    ],
    tableCaption: "Dokumente und Zertifikate",
    colDocument: "Dokument",
    colIssuer: "Aussteller · Datum",
    colActions: "Aktionen",
    pdf: "pdf",
    pdfAria: "{doc} als PDF öffnen (neuer Tab)",
    verify: "prüfen",
    verifyAria: "Echtheit von {doc} beim Anbieter prüfen (neuer Tab)",
    unavailable: "Das PDF wird noch bereitgestellt.",
    documents: {
      umschulung: { title: "Umschulungszeugnis", issuer: "COMCAVE.COLLEGE · 28.05.2026" },
      notenspiegel: { title: "Notenspiegel", issuer: "COMCAVE.COLLEGE · 12 Lernfelder" },
      praxis: { title: "Arbeitszeugnis Praxisphase", issuer: "KEMWEB / robotspaceship · 2026" },
      triona: { title: "Arbeitszeugnis Java Enterprise Trainee", issuer: "Triona · 2024" },
      michelin: { title: "Arbeitszeugnis", issuer: "Michelin · 2012–2024" },
      sap: {
        title: "SAP S/4HANA 2023 · Foundation Level",
        issuer: "With Distinction · 25.02.2025",
      },
      "meta-js": { title: "Programming with JavaScript", issuer: "Meta / Coursera · 04/2023" },
      "meta-vc": { title: "Version Control", issuer: "Meta / Coursera · 04/2023" },
      "meta-fe": {
        title: "Introduction to Front-End Development",
        issuer: "Meta / Coursera · 04/2023",
      },
    },
  },
  contact: {
    path: "kontakt",
    title: "Lassen Sie uns ins Gespräch kommen.",
    text: "Erzählen Sie mir, was Sie vorhaben. Ich freue mich darauf, Sie persönlich kennenzulernen.",
    navAria: "Kontaktwege",
    labels: {
      email: "e-mail",
      phone: "telefon",
      github: "github",
      linkedin: "linkedin",
      portfolio: "portfolio",
      cv: "lebenslauf",
    },
    cvValue: "PDF öffnen",
    linkedinValue: "Profil",
    portfolioValue: "Mein Portfolio",
  },
  footer: {
    privacy: "Datenschutz",
    imprint: "Impressum",
    legalNav: "Rechtliches",
  },
  legal: {
    privacy: {
      kicker: "hinweise / datenschutz",
      title: "Datenschutzerklärung",
      description:
        "Datenschutzerklärung der digitalen Bewerbung von Steven Cleveland: Hosting bei Vercel, keine Cookies, kein Tracking.",
      blocks: [
        { kind: "h", text: "Verantwortlicher" },
        { kind: "p", text: "Steven Cleveland\nKreuznacher Str. 56\n55546 Pfaffen-Schwabenheim" },
        { kind: "p", label: "E-Mail:", email: true },
        { kind: "h", text: "Hosting bei Vercel" },
        {
          kind: "p",
          text: "Diese Website wird bei Vercel Inc. gehostet. Beim Aufruf der Website verarbeitet Vercel automatisch Server-Logfiles: IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene Seite sowie Angaben zum Browser (zum Beispiel Browsertyp, Version und Betriebssystem). Zweck ist der Betrieb und die Sicherheit der Website. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; das berechtigte Interesse liegt in einer stabilen und sicheren Bereitstellung.",
        },
        {
          kind: "p",
          text: "Vercel Inc. hat ihren Sitz in den USA. Eine Übermittlung personenbezogener Daten in die USA stützt sich auf das EU-US Data Privacy Framework.",
        },
        { kind: "h", text: "Dokumente (PDF)" },
        {
          kind: "p",
          text: "Die verlinkten Nachweise werden über Vercel Blob bereitgestellt. Beim Öffnen eines Dokuments fallen dieselben technischen Zugriffsdaten an wie oben beschrieben.",
        },
        { kind: "h", text: "Keine Cookies, kein Tracking" },
        {
          kind: "p",
          text: "Diese Website setzt keine Cookies und verwendet keine Analyse- oder Tracking-Werkzeuge. Schriften werden von dieser Website selbst ausgeliefert; Inhalte von Drittanbietern werden nicht nachgeladen. Der Umschalter für das Farbschema speichert nichts: Die Auswahl gilt nur, bis die Seite neu geladen wird. Externe Links werden erst durch einen Klick geöffnet.",
        },
        { kind: "h", text: "Ihre Rechte" },
        {
          kind: "p",
          text: "Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung sowie das Recht, der Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO zu widersprechen. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren.",
        },
      ],
    },
    imprint: {
      kicker: "hinweise / impressum",
      title: "Impressum",
      description: "Impressum der digitalen Bewerbung von Steven Cleveland.",
      blocks: [
        { kind: "h", text: "Angaben gemäß § 5 DDG und § 18 Abs. 1 MStV" },
        { kind: "p", text: "Steven Cleveland\nKreuznacher Str. 56\n55546 Pfaffen-Schwabenheim" },
        { kind: "p", label: "E-Mail:", email: true },
      ],
    },
  },
  scene: {
    title: "Steven Cleveland | Digitale Bewerbung",
    imageAlt: "Beleuchteter Schreibtisch mit Monitor, auf dem die Bewerbung läuft",
    frameTitle: "Interaktive Vorschau der digitalen Bewerbung von Steven Cleveland",
    planeAria: "Interaktive Bewerbung im Monitor",
    hitGroupAria: "Bewerbungsnavigation im Monitor",
    hitAria: {
      projekte: "Projekte öffnen",
      praxis: "Praxis öffnen",
      profil: "Profil öffnen",
      weg: "Werdegang öffnen",
      kenntnisse: "Kenntnisse öffnen",
      nachweise: "Nachweise öffnen",
      kontakt: "Kontakt öffnen",
    },
    direct: "Direkt zur Bewerbung",
    directAria: "Direkt zur Bewerbung, ohne Kamerafahrt",
    switchHint: "Klicken und Licht anschalten",
    switchHintSr:
      "Ein Klick, die Eingabetaste oder das erste Scrollen schaltet Licht und Rechner ein. Danach geht es mit Scrollen weiter.",
    switchAria: "Licht und Rechner einschalten",
    loading: "bewerbung wird geladen",
    enterHint: "Scrollen und eintreten",
    enterHintSr:
      "Scrollen, Pfeil nach unten, Bild ab, Leertaste oder Wischen öffnet die Bewerbung im Monitor.",
    langAria: "Switch page language to English",
    brandAria: "Steven Cleveland, Startseite",
  },
};
