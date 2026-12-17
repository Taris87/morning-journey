import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    title: "Steven Cleveland | Software development & AI engineering",
    description:
      "Digital application by Steven Cleveland for software development, AI engineering and AI automation.",
    ogLocale: "en_US",
  },
  ui: {
    skip: "Skip to main content",
    mainNav: "Main navigation",
    brandAria: "steven.cleveland, back to the top",
    toTop: "Back to top",
    newTab: "(opens in a new tab)",
    close: "Close",
    langSwitch: "DE",
    langSwitchAria: "Auf Deutsch wechseln",
    themeToDark: "Switch to dark theme",
    themeToLight: "Switch to light theme",
    monitorFull: "Monitor home",
    monitorShort: "Monitor",
    monitorAria: "Return to monitor home",
  },
  nav: {
    projekte: "Projects",
    praxis: "Experience",
    profil: "Profile",
    weg: "Career",
    kenntnisse: "Skills",
    nachweise: "Credentials",
    kontakt: "Contact",
  },
  worlds: {
    barAria: "The five worlds",
    indicator: "World {n} of {total} · {name}",
    transition: "World {from} → {to} · {fromName} → {toName}",
    scrollHint: "Keep scrolling",
    items: [
      {
        id: "lernen",
        name: "Learn",
        intro:
          "Where I come from: more than eleven years in production and quality, then retraining with a final grade of 1.3.",
      },
      {
        id: "anwenden",
        name: "Practise",
        intro:
          "1,170 hours of hands-on work with n8n, local language models and interfaces. And what employers say about me.",
      },
      {
        id: "bauen",
        name: "Build",
        intro: "From client projects to this application, with the tools behind them.",
      },
      {
        id: "bewerben",
        name: "Apply",
        intro: "Who I am, what I bring and when I can start.",
      },
      {
        id: "job",
        name: "Job",
        intro: "The next step is yours: a conversation.",
      },
    ],
  },
  hero: {
    whoTitle: "Digital application",
    whoSub: "Software development & AI engineering",
    portrait: {
      alt: "Portrait of Steven Cleveland",
      open: "Enlarge the portrait of Steven Cleveland",
      close: "Close photo",
    },
    leadStrong: "Junior software developer and AI engineer",
    leadRest:
      " focused on AI integration and process automation. Scroll through five worlds and follow me from learning through practice to your team.",
    status: [
      { text: "Retraining completed" },
      { text: "Final grade: 1.3" },
      { text: "IHK final examination (AP2) pending", waiting: true },
    ],
    ctaPrimary: "View projects",
    ctaSecondary: "Get in touch",
    workflow: {
      name: "application.workflow",
      context: "Learn → Job",
      badge: "running · step 04 of 06",
      srDescription:
        "Diagram of the application path in six steps: learn (retraining, final grade 1.3), practise (work placement, 1,170 hours), build (projects), apply (this application, where you are now), interview and job (still open).",
      nodes: [
        {
          label: "Learn",
          title: "Retraining",
          sub: "Application development · final grade 1.3",
        },
        { label: "Practise", title: "Work placement", sub: "1,170 h · AI workflows on the job" },
        { label: "Build", title: "Projects", sub: "Python · TypeScript · n8n" },
        { label: "Apply", title: "This application", sub: "You are here", state: "current" },
        { label: "Interview", title: "First meeting", sub: "Your questions, my answers" },
        { label: "Job", title: "Your team", sub: "open · waiting for your signal", state: "open" },
      ],
      chips: ["Python", "TypeScript", "Next.js", "n8n", "PostgreSQL", "AI agents"],
    },
  },
  statement: {
    aria: "In short",
    kicker: "// in short",
    text: "More than eleven years in *production* and *quality*. Retraining completed with a final grade of *1.3*. Today I combine software, APIs and *local language models* into end-to-end *automation*.",
  },
  projects: {
    path: "projects",
    title: "What I have built.",
    intro:
      "For each project I tell you briefly what it was about, how I solved it and what I used. Where possible, you can try the demo and look at the code.",
    filterAria: "Filter projects",
    filters: {
      all: "all",
      praxis: "work",
      fullstack: "full-stack",
      ki: "ai systems",
      web: "websites",
      lern: "learning",
      exp: "experiments",
    },
    shown: "{n} projects shown",
    note: "Besides the client projects, I show my own developments, designs and learning projects here.",
    more: "more …",
    liveDemo: "Live demo",
    sourceCode: "Source code",
    cases: {
      "live-ticker": {
        cid: "Client project · Work placement",
        title: "Automated live ticker from time entries",
        teaser:
          "Time entries are checked automatically, worded clearly and shown in the live ticker.",
        imageAlt:
          "Workflow in n8n: from the webhook through the check, the AI agent and the JSON validator to the database and the live ticker",
        definitions: [
          { term: "Role", value: "Planned and built on my own" },
          {
            term: "Task",
            value:
              "Time entries came in as free text and were processed by hand. This was supposed to run automatically.",
          },
          {
            term: "Process",
            value:
              "The time-tracking system sends every entry to my workflow via webhook. There it is checked, and a local language model turns the raw text into one factual sentence. The original and the new version are stored and passed to the live ticker. If something goes wrong, the workflow stops and sends a warning email.",
          },
          {
            term: "Showcase",
            value:
              "On the demo page you can follow the workflow step by step, with four scenarios and made-up sample data.",
          },
        ],
        stack: [
          "n8n",
          "Webhooks",
          "JavaScript",
          "JSON",
          "Ollama",
          "AI agent",
          "MySQL",
          "HTTP / API",
          "Error handling",
        ],
      },
      touren: {
        cid: "Client project · Logistics",
        title: "Tour automation for a transport company",
        teaser: "Finds suitable loads along planned tours and shows which ones are worth it.",
        imageAlt:
          "Planning of one test vehicle: its tours on the left, the map with the route and the search areas in the middle, matching freight offers on the right",
        definitions: [
          { term: "Role", value: "Concept, architecture and implementation" },
          {
            term: "Task",
            value:
              "Vehicles should run empty as little as possible. So the system looks for suitable extra loads for every tour: for the return trip, on the way or between two jobs. If a vehicle has no tour, it searches around its location.",
          },
          {
            term: "Process",
            value:
              "A spatial database checks whether pickup and delivery are close to the route and in the direction of travel. Then my own routing service calculates the detour and the times on real roads. Anything that does not fit by weight, load space or body type drops out at once. The rest is sorted by estimated surplus.",
          },
          {
            term: "Planning",
            value:
              "A timeline shows the whole week of every vehicle with tours, buffers and gaps. Fitting suggestions appear dashed in the plan, and the map shows the route before and after. For drivers I built a mobile view where they can see their tour and confirm stops.",
          },
          {
            term: "Principle",
            value:
              "The software calculates, a person decides. It works with fixed rules instead of AI so that every suggestion stays traceable. Nothing is booked automatically, and every decision is logged.",
          },
          {
            term: "Quality",
            value:
              "Around 2,000 tests back up the web app. On every change the CI checks types, module boundaries and at least 85% test coverage, and every single branch in the most important modules. Login and permissions are checked by the server.",
          },
          {
            term: "Status",
            value:
              "Search, planning and the web app have been accepted. The real freight exchange follows as soon as its interface is approved. Until then the system works with test offers. On GitHub you will find a version with made-up data.",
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
        cid: "Own project · AI agents",
        title: "AI agents for websites and dispatching",
        teaser:
          "A team of AI agents for websites and an assistant for dispatching. Checks run automatically, people decide.",
        imageAlt:
          "Illustration: five robots work on their own tasks, connected to a glowing core in the middle. In front stands an empty desk with a button for the approval",
        definitions: [
          { term: "Role", value: "Concept and implementation" },
          {
            term: "Websites",
            value:
              "An orchestrator takes the job and assigns it to agents for analysis, design, implementation, animation and quality. When it is about looks, I get three drafts first. Only the one I choose is built.",
          },
          {
            term: "Safeguards",
            value:
              "Type checks, linting, tests and the build run before every pull request. If anything is red, it stops there. Risky Git commands are blocked, and nothing goes live without my approval.",
          },
          {
            term: "Assistant",
            value:
              "I built a dedicated assistant for the dispatching of a transport company. It knows the rules of the business, evaluates loads, plans tours, does the costing and writes reports. The decision stays with people.",
          },
          {
            term: "Memory",
            value: "Both systems remember corrections and wishes and read them before every task.",
          },
        ],
        stack: [
          "Multi-agent orchestration",
          "Skills",
          "Hooks",
          "Node.js",
          "Markdown knowledge base",
          "Git",
          "GitHub CLI",
        ],
      },
      casecobra: {
        cid: "Full-stack · E-commerce",
        title: "CaseCobra: design phone cases in 3D",
        teaser: "Upload a picture, design the case and see it in 3D.",
        definitions: [
          { term: "Task", value: "An online shop where you design your own phone case." },
          {
            term: "Scope",
            value:
              "You upload a picture, move it into place and choose model and material. The design is saved automatically and shown in 3D.",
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
        imageAlt: "CaseCobra home page with a phone case preview",
      },
      blockhaus: {
        cid: "Website · Own design",
        title: "Bernd’s Blockhaus: website for an inn",
        teaser: "An inn with the look of a mountain hut, with menu, gallery and inquiry form.",
        definitions: [
          {
            term: "Task",
            value: "I completely redesigned the website of an inn with holiday flats and a farm.",
          },
          {
            term: "Scope",
            value:
              "Eight pages with menu, holiday flats, gallery and inquiry form. All content is kept in one place and is easy to change.",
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
        imageAlt: "Bernd’s Blockhaus home page with a photo collage",
      },
      vital: {
        cid: "Landing page · Client project",
        title: "Vital Movement Center: landing page",
        teaser:
          "With light and dark mode, details on every service and a strict Content Security Policy.",
        definitions: [
          {
            term: "Task",
            value:
              "A landing page for a studio that offers kinesiology taping, medical training and wellness massages.",
          },
          {
            term: "Build",
            value:
              "Plain HTML, CSS and JavaScript without a framework. Plus light and dark mode, pop-ups for the services, scroll animations and a strict Content Security Policy.",
          },
        ],
        stack: ["HTML", "CSS", "JavaScript", "Content Security Policy", "GitHub Pages"],
        imageAlt: "Vital Movement Center home page in dark mode",
      },
      bewerbung: {
        cid: "Own project · Web app",
        title: "This application: a web app in two languages",
        teaser: "Five worlds on one page, with custom scroll control and no tracking at all.",
        definitions: [
          {
            term: "Task",
            value:
              "I wanted an application that shows what I can do instead of just listing it. Career, credentials and projects are in one place, in German and English.",
          },
          {
            term: "Build",
            value:
              "Built with Next.js, React and TypeScript. I wrote the scroll control without an animation library. On a computer the page starts at a desk, and from there the camera moves into the monitor.",
          },
          {
            term: "Principles",
            value:
              "If you prefer less motion, you see everything at once without animation. There are no cookies, no tracking and no third-party scripts.",
          },
          {
            term: "Quality",
            value:
              "Type checks, linting, unit tests, the build and browser tests with Playwright run before every change.",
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
        imageAlt: "First world of the digital application with name, introduction and world bar",
      },
    },
    gallery: {
      hint: "Scroll · the gallery moves sideways",
      progress: "Project {n} of {total}",
      srHint:
        "The projects are laid out side by side. Use the Tab key to reach each project; it moves into the centre.",
    },
    agentFlow: {
      name: "website-project.flow",
      badge: "6 steps",
      steps: ["Brief", "Three drafts", "Choice", "Build", "Check", "Pull request"],
    },
    liveTicker: {
      logBar: "process.log",
      logSteps: "6 steps",
      log: [
        {
          title: "Webhook",
          text: "Receives new time entries; for testing I start it by hand",
        },
        {
          title: "Validation",
          text: "Prepares the data, splits entries and sorts out empty ones",
        },
        {
          title: "AI agent · Ollama",
          text: "A local language model turns the raw text into one clear sentence",
        },
        {
          title: "JavaScript",
          text: "My code checks the AI's answer and brings the data together",
        },
        {
          title: "MySQL · HTTP API",
          text: "Stores the original and the new version and passes both on",
        },
        {
          title: "Live ticker",
          text: "Shows the finished entry and triggers a notification",
        },
      ],
      buttons: {
        tech: "How I built it",
        result: "Result",
        privacy: "Confidentiality",
      },
      dialogs: {
        tech: {
          file: "details/live-ticker.md",
          kicker: "Customer project · Workflow",
          title: "How I built it",
          body: [
            { kind: "h", text: "When something goes wrong" },
            {
              kind: "p",
              label: "Errors:",
              text: "I catch errors of the AI and errors of the database separately. That way nothing keeps running wrong unnoticed.",
            },
            {
              kind: "p",
              label: "Notifications:",
              text: "At the end an email goes out, on success as well as on an error.",
            },
            { kind: "h", text: "What I did" },
            {
              kind: "ul",
              items: [
                "Planned and built the complete workflow, from the first input to the live ticker.",
                "Built the logic in n8n, with branches, checks and separate paths for errors.",
                "Wrote my own JavaScript nodes that process and organise the data.",
                "Ran a language model locally with Ollama and connected it through an AI agent.",
                "Set up the AI so that every entry becomes one factual sentence.",
                "Connected the MySQL database and the live ticker via HTTP.",
                "Set up email notifications for success and errors.",
                "Tested everything with different inputs, including the error paths.",
              ],
            },
          ],
        },
        result: {
          file: "details/result.md",
          kicker: "Customer project · Workflow",
          title: "Result",
          body: [
            {
              kind: "p",
              label: "The result:",
              text: "I met all requirements and reduced development time. For data protection I deliberately chose a local language model: the texts are not sent to any external AI provider. The workflow is built so that further steps are easy to add.",
            },
          ],
        },
        privacy: {
          file: "details/confidentiality.md",
          kicker: "Customer project · Workflow",
          title: "Privacy and confidentiality",
          body: [
            {
              kind: "p",
              label: "Why anonymous?",
              text: "The project belongs to a client. That is why I do not mention names or show internal data or original screenshots. I redrew the process for this page so you can still see how the workflow works.",
            },
          ],
        },
      },
    },
    minis: {
      vocabularytrainer: {
        title: "VocabularyTrainer",
        text: "German/English vocabulary trainer · React, Firebase",
      },
      quizapp: {
        title: "QuizApp",
        text: "Quiz with categories and your own questions · React, TypeScript",
      },
      myportfolio: {
        title: "MyPortfolio",
        text: "My web projects from before the retraining",
      },
      pacman: { title: "Pac-Man OldSchool", text: "Browser game · JavaScript, HTML, CSS" },
      rechenapp: { title: "Maths app", text: "Mental arithmetic that gets harder step by step" },
      iphone: {
        title: "iPhone animation",
        text: "Animated interface with colour variations · HTML, CSS",
      },
    },
    miniLinks: { open: "open", demo: "demo", code: "code" },
  },
  practice: {
    path: "experience",
    title: "Integrating AI systems and automating processes.",
    intro:
      "This is what I worked on in practice, from AI workflows and local language models to Java.",
    modules: [
      {
        tab: "workflows",
        tool: "n8n",
        title: "AI agents and workflows",
        text: "I planned and built automations with n8n, from the first trigger to the finished result. Where the building blocks were not enough, I added my own in JavaScript.",
        chips: ["n8n", "JavaScript", "JSON", "APIs / interfaces"],
      },
      {
        tab: "local-ai",
        tool: "docker",
        title: "Local AI environments",
        text: "As part of the team I worked on local AI solutions with Docker, Ollama and Open WebUI. They were used by customers.",
        chips: ["Docker", "Ollama", "Open WebUI"],
      },
      {
        tab: "java",
        tool: "jdk 17/21",
        title: "Java and software engineering",
        text: "At Triona's Java Academy I learned Java intensively, with JDK 17 and 21 and the fundamentals of good software development.",
        chips: ["Java", "JDK 17/21"],
      },
      {
        tab: "web",
        tool: "github pages",
        title: "Web development and personal projects",
        text: "I was already building my own web projects before the retraining. You can see them in my first portfolio.",
        chips: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
        link: "Open portfolio",
      },
    ],
    voices: {
      head: "// what employers write",
      note: "Translated from the German employment references.",
      link: "reference",
      linkAria: "reference: open {doc} as PDF (new tab)",
      items: [
        {
          quote:
            "Thanks to his solid prior knowledge and outstanding commitment, he acquired comprehensive practical skills within a very short time and was a valuable employee for us.",
          source: "KEMWEB / robotspaceship · work placement · 04/2026",
          doc: "praxis",
        },
        {
          quote:
            "Thanks to his precise analytical skills and his remarkable ability to grasp things quickly, he was able at all times to assess even difficult situations correctly at once and to find good solutions quickly.",
          source: "Michelin · employment reference · 02/2024",
          doc: "michelin",
        },
        {
          quote:
            "We thank him for the consistently outstanding, productive and inspiring collaboration and very much regret losing him.",
          source: "KEMWEB / robotspaceship · work placement · 04/2026",
          doc: "praxis",
        },
      ],
    },
  },
  profile: {
    path: "profile",
    title: "Building software. Integrating AI into processes.",
    intro:
      "I develop software and bring AI to where it helps in everyday work. I enjoy projects most where software, interfaces and local language models work together and someone ends up with less work.",
    facts: {
      aria: "Key facts",
      items: [
        { label: "available", value: "immediately" },
        { label: "role", value: "Junior software developer / AI engineer" },
        { label: "region", value: "Rhine-Main area · hybrid or remote" },
        { label: "hours", value: "Full-time" },
      ],
    },
    cv: {
      label: "CV (PDF)",
      unavailable: "The PDF will be available soon.",
    },
    metrics: [
      {
        label: "final grade · retraining",
        value: "1.3",
        from: "6.0",
        to: "1.0",
        width: "94%",
        text: "Final retraining grade · very good",
      },
      {
        label: "work placement",
        value: "1,170",
        unit: "h",
        from: "09/2025",
        to: "04/2026",
        width: "100%",
        text: "Hours of in-company practical experience",
      },
      {
        label: "michelin",
        value: "11+",
        unit: "years",
        from: "10/2012",
        to: "02/2024",
        width: "100%",
        text: "Professional experience at Michelin",
      },
    ],
    focus: {
      head: "// my professional focus",
      lead: "I build AI into existing processes. During my work placement, for example, I developed a complete workflow for a live ticker with n8n, a local language model, JavaScript and MySQL.",
      text: "From more than eleven years in production I bring what you do not learn from tutorials: being careful, taking responsibility and working in a team.",
      button: "Profile and exam status",
      dialog: {
        file: "details/profile.md",
        kicker: "Details",
        title: "Profile and exam status",
        body: [
          {
            kind: "p",
            label: "Profile:",
            text: "My focus is on building existing AI models into software so that they work in everyday use. That includes data processing, interfaces and the way the individual steps work together.",
          },
          {
            kind: "p",
            label: "Examination status:",
            text: "I completed my retraining at COMCAVE.COLLEGE with an overall grade of 1.3 (very good). The IHK final examination (AP2) is still pending.",
          },
        ],
      },
    },
    strengths: {
      head: "// what I bring to a team",
      items: [
        "Sense of responsibility",
        "Teamwork",
        "Quality focus",
        "Structured approach",
        "Willingness to learn",
        "Solution-oriented mindset",
      ],
    },
  },
  career: {
    path: "career",
    title: "A deliberate move into IT.",
    intro: "From a trade through production to software development.",
    details: "details",
    close: "close",
    partOfRetraining: "part of the retraining",
    items: [
      {
        id: "praxisphase",
        period: "09/2025 – 04/2026",
        title: "Work placement in software development and AI automation",
        place: "KEMWEB / robotspaceship · Mainz, Germany",
        teaser: "At a consultancy I planned and built AI workflows with n8n and JavaScript.",
        chips: ["n8n", "JavaScript", "JSON", "Docker", "Ollama", "Open WebUI"],
        branch: true,
        details: [
          {
            kind: "ul",
            items: [
              "Planned and built AI workflows with n8n.",
              "Worked with JavaScript and JSON and connected external interfaces.",
              "Tested different language models and compared their results.",
              "Worked on solutions with Docker, Ollama and Open WebUI.",
            ],
          },
        ],
      },
      {
        id: "umschulung",
        period: "08/2024 – 05/2026",
        title: "Retraining as an IT specialist in application development",
        place: "COMCAVE.COLLEGE · Mainz, Germany",
        teaser: "Completed with an overall grade of 1.3, plus 1,170 hours of practical work.",
        chips: ["Java", "SQL", "Software engineering", "Scrum"],
        details: [
          {
            kind: "ul",
            items: [
              "Completed with an overall grade of **very good (1.3)**.",
              "1,170 hours of work placement.",
              "Key topics: procedural and object-oriented programming, databases and SQL, networking, IT security and data protection, software quality, cloud concepts and agile project management.",
            ],
          },
        ],
      },
      {
        id: "triona",
        period: "03/2024 – 05/2024",
        title: "Java software developer trainee",
        place: "Triona GmbH · Mainz, Germany",
        teaser: "Intensive Java course (JDK 17/21) and software engineering fundamentals.",
        chips: ["Java", "JDK 17/21", "Software engineering"],
        details: [
          {
            kind: "ul",
            items: [
              "Java Academy focused on Java Enterprise.",
              "Intensive course covering Java JDK 17/21, software engineering fundamentals and professional communication.",
            ],
          },
        ],
      },
      {
        id: "michelin",
        period: "10/2012 – 02/2024",
        title: "Machine operator · team coordinator · quality representative",
        place: "Michelin · Bad Kreuznach, Germany",
        teaser: "From machine operation to team coordinator and quality representative.",
        chips: ["Production", "Quality management", "Team coordination"],
        old: true,
        details: [
          {
            kind: "ul",
            items: [
              "I started as a machine operator.",
              "Later I became team coordinator and quality representative.",
              "I learned to keep an eye on processes, ensure quality and coordinate a team.",
            ],
          },
        ],
      },
      {
        id: "metallbauer",
        period: "09/2004 – 05/2008",
        title: "Metalworker · structural engineering",
        place: "Fensterbau Hum · Sommerloch, Germany",
        teaser: "Completed vocational training in a technical and craft field.",
        chips: [],
        old: true,
        details: [
          {
            kind: "p",
            text: "Completed vocational training in a technical trade. Final grade: 3.",
          },
        ],
      },
    ],
    stage: {
      kicker: "// from the plant to the code",
      from: "Production & quality",
      to: "Software & AI",
      chapters: ["michelin", "umschulung", "praxisphase"],
    },
  },
  skills: {
    path: "skills",
    title: "Tools and fundamentals.",
    intro: "I learned and used these in my retraining, at work and in my own projects.",
    groups: [
      {
        head: "// programming + web",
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
        head: "// ai engineering + automation",
        items: [
          "Agentic coding",
          "AI agent workflows",
          "Agent orchestration",
          "LLM integration",
          "Local LLMs · Ollama",
          "n8n",
          "JavaScript code nodes",
          "JSON processing",
          "API integration",
          "Output validation",
          "Error handling",
          "Docker",
          "Open WebUI",
        ],
      },
      {
        head: "// software development + data",
        items: [
          "Object-oriented programming",
          "SQL",
          "PostgreSQL",
          "PostGIS",
          "MySQL",
          "Prisma",
          "SQLAlchemy · Alembic",
          "Firebase / Firestore",
          "Interfaces",
          "Version control",
          "GitHub Actions (CI)",
          "Unit testing",
          "Vitest",
          "Playwright",
          "pytest",
          "Scrum",
        ],
      },
      {
        head: "// systems + office",
        items: ["Linux", "SAP S/4HANA", "MS Office"],
        below: { head: "// languages", items: ["German · C2", "English · B2"] },
      },
    ],
    layers: {
      aria: "Tech stack in three layers",
      items: [
        {
          id: "ui",
          name: "Interface",
          sub: "What people see and use",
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
          name: "Logic",
          sub: "What checks, calculates and automates",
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
          name: "Data",
          sub: "What is stored and connected",
          tools: ["SQL", "PostgreSQL", "PostGIS", "MySQL", "Prisma", "Firebase / Firestore"],
        },
      ],
    },
  },
  credentials: {
    path: "credentials",
    title: "Credentials and results.",
    intro:
      "You can open all references and certificates here in the original. The Meta certificates can be verified directly at Coursera.",
    gradeHead: "// retraining · application development",
    grade: "1.3",
    gradeLine1: "very good · 12 Aug 2024 – 28 May 2026",
    gradeLine2: "1,170 hours of in-company practical experience",
    gradeGridAria: "Grades of the 12 learning fields",
    legendTop: "6 × 1.0",
    legendGood: "6 × 1.3",
    gradeButton: "Grade transcript in detail",
    gradeDialog: {
      file: "details/grade-transcript.md",
      kicker: "COMCAVE.COLLEGE · 2026",
      title: "Grade transcript in detail",
      fieldCol: "Learning field",
      gradeCol: "Grade",
    },
    fields: [
      { name: "Business administration", short: "Business", grade: "1.0", top: true },
      {
        name: "Quality management, IT security and data protection I",
        short: "IT security I",
        grade: "1.3",
        top: false,
      },
      {
        name: "Network and communications technology",
        short: "Networks",
        grade: "1.3",
        top: false,
      },
      { name: "Systems engineering I", short: "Systems", grade: "1.0", top: true },
      {
        name: "Service delivery / customer relationship management",
        short: "Customer relations",
        grade: "1.3",
        top: false,
      },
      {
        name: "Procedural and object-oriented programming",
        short: "Programming",
        grade: "1.3",
        top: false,
      },
      { name: "Technical English", short: "English", grade: "1.3", top: false },
      { name: "Databases", short: "Databases", grade: "1.0", top: true },
      {
        name: "Quality management, IT security and data protection II",
        short: "IT security II",
        grade: "1.3",
        top: false,
      },
      { name: "Specialist module I", short: "Specialist I", grade: "1.0", top: true },
      { name: "Cross-disciplinary module II", short: "Cross-field II", grade: "1.0", top: true },
      { name: "Specialist module II", short: "Specialist II", grade: "1.0", top: true },
    ],
    tableCaption: "Documents and certificates",
    colDocument: "Document",
    colIssuer: "Issuer · Date",
    colActions: "Actions",
    pdf: "pdf",
    pdfAria: "Open {doc} as PDF (new tab)",
    verify: "verify",
    verifyAria: "Verify {doc} with the provider (new tab)",
    unavailable: "The PDF will be available soon.",
    documents: {
      umschulung: { title: "Retraining certificate", issuer: "COMCAVE.COLLEGE · 28 May 2026" },
      notenspiegel: { title: "Grade transcript", issuer: "COMCAVE.COLLEGE · 12 learning fields" },
      praxis: {
        title: "Employment reference, work placement",
        issuer: "KEMWEB / robotspaceship · 2026",
      },
      triona: { title: "Employment reference, Java Enterprise trainee", issuer: "Triona · 2024" },
      michelin: { title: "Employment reference", issuer: "Michelin · 2012–2024" },
      sap: {
        title: "SAP S/4HANA 2023 · Foundation Level",
        issuer: "With Distinction · 25 Feb 2025",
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
    path: "contact",
    title: "Let's start a conversation.",
    text: "I would welcome the opportunity to learn more about your requirements and introduce myself in person.",
    navAria: "Ways to get in touch",
    labels: {
      email: "e-mail",
      phone: "phone",
      github: "github",
      linkedin: "linkedin",
      portfolio: "portfolio",
      cv: "cv",
    },
    cvValue: "Open PDF",
    linkedinValue: "Profile",
    portfolioValue: "My portfolio",
  },
  footer: {
    privacy: "Privacy",
    imprint: "Legal notice",
    legalNav: "Legal",
  },
  legal: {
    privacy: {
      kicker: "information / privacy",
      title: "Privacy policy",
      description:
        "Privacy policy of Steven Cleveland’s digital application: hosting with Vercel, no cookies, no tracking.",
      blocks: [
        { kind: "h", text: "Controller" },
        {
          kind: "p",
          text: "Steven Cleveland\nKreuznacher Str. 56\n55546 Pfaffen-Schwabenheim\nGermany",
        },
        { kind: "p", label: "Email:", email: true },
        { kind: "h", text: "Hosting with Vercel" },
        {
          kind: "p",
          text: "This website is hosted by Vercel Inc. When the website is accessed, Vercel automatically processes server log files: IP address, date and time of access, the requested page and browser information (for example browser type, version and operating system). The purpose is the operation and security of the website. The legal basis is Article 6(1)(f) GDPR; the legitimate interest lies in providing the website in a stable and secure way.",
        },
        {
          kind: "p",
          text: "Vercel Inc. is based in the United States. Any transfer of personal data to the United States relies on the EU-US Data Privacy Framework.",
        },
        { kind: "h", text: "Documents (PDF)" },
        {
          kind: "p",
          text: "The linked credentials are served via Vercel Blob. Opening a document involves the same technical access data as described above.",
        },
        { kind: "h", text: "No cookies, no tracking" },
        {
          kind: "p",
          text: "This website sets no cookies and uses no analytics or tracking tools. Fonts are served by this website itself; no third-party content is loaded. The colour scheme switch stores nothing: the choice only applies until the page is reloaded. External links are opened only when clicked.",
        },
        { kind: "h", text: "Your rights" },
        {
          kind: "p",
          text: "You have the right to access, rectification, erasure and restriction of processing, and the right to object to processing based on Article 6(1)(f) GDPR. You may also lodge a complaint with a data protection supervisory authority.",
        },
      ],
    },
    imprint: {
      kicker: "information / legal notice",
      title: "Legal notice",
      description: "Legal notice of Steven Cleveland’s digital application.",
      blocks: [
        { kind: "h", text: "Information pursuant to § 5 DDG and § 18(1) MStV" },
        {
          kind: "p",
          text: "Steven Cleveland\nKreuznacher Str. 56\n55546 Pfaffen-Schwabenheim\nGermany",
        },
        { kind: "p", label: "Email:", email: true },
      ],
    },
  },
  scene: {
    title: "Steven Cleveland | Digital application",
    imageAlt: "Lit desk with a monitor showing the application",
    frameTitle: "Interactive preview of Steven Cleveland's digital application",
    planeAria: "Interactive application on the monitor",
    hitGroupAria: "Application navigation on the monitor",
    hitAria: {
      projekte: "Open projects",
      praxis: "Open experience",
      profil: "Open profile",
      weg: "Open career",
      kenntnisse: "Open skills",
      nachweise: "Open credentials",
      kontakt: "Open contact",
    },
    direct: "Go straight to the application",
    directAria: "Go straight to the application, without the camera move",
    switchHint: "Click to switch on the light",
    switchHintSr:
      "A click, the Enter key or the first scroll switches on the light and the computer. After that, scroll to go on.",
    switchAria: "Switch on the light and the computer",
    loading: "loading application",
    enterHint: "Scroll to enter",
    enterHintSr:
      "Scroll, press the down arrow, Page Down or Space, or swipe to open the application on the monitor.",
    langAria: "Switch page language to German",
    brandAria: "Steven Cleveland, home",
  },
};
