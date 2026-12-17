import type { SectionId, WorldId } from "@/lib/sections";

export type FilterId = "all" | "praxis" | "fullstack" | "ki" | "web" | "lern" | "exp";
export type ProjectCategory = Exclude<FilterId, "all">;
export type CaseId =
  "live-ticker" | "touren" | "agenten" | "casecobra" | "blockhaus" | "vital" | "bewerbung";
export type MiniId =
  "vocabularytrainer" | "quizapp" | "myportfolio" | "pacman" | "rechenapp" | "iphone";
export type DocumentId =
  | "umschulung"
  | "notenspiegel"
  | "praxis"
  | "triona"
  | "michelin"
  | "sap"
  | "meta-js"
  | "meta-vc"
  | "meta-fe";

/** Inline text may contain **bold** spans. */
export type RichBlock =
  | { kind: "p"; label?: string; text?: string; email?: boolean }
  | { kind: "ul"; items: string[] }
  | { kind: "h"; text: string };

export interface DialogText {
  file: string;
  kicker: string;
  title: string;
  body: RichBlock[];
}

export interface Definition {
  term: string;
  value: string;
}

export interface CaseText {
  /** Kind of project; the component puts the number from the order in front ("01 · …"). */
  cid: string;
  title: string;
  /** One line for the gallery card. */
  teaser: string;
  definitions: Definition[];
  stack: string[];
  imageAlt: string;
}

export interface MiniText {
  title: string;
  text: string;
}

export interface CareerItem {
  id: string;
  period: string;
  title: string;
  place: string;
  teaser: string;
  chips: string[];
  details: RichBlock[];
  /** Stations before the move into IT are drawn in a muted colour. */
  old?: boolean;
  /** Placement that belongs to the retraining (side branch in the graph). */
  branch?: boolean;
}

export interface Dictionary {
  meta: { title: string; description: string; ogLocale: string };
  ui: {
    skip: string;
    mainNav: string;
    brandAria: string;
    toTop: string;
    newTab: string;
    close: string;
    langSwitch: string;
    langSwitchAria: string;
    themeToDark: string;
    themeToLight: string;
    monitorFull: string;
    monitorShort: string;
    monitorAria: string;
  };
  nav: Record<SectionId, string>;
  /**
   * The five worlds (order of WORLDS): indicator in the header, world bar and scroll hint in the
   * hero, and a short introduction at the gate of every world.
   */
  worlds: {
    barAria: string;
    /** Purely visual, with {n}, {total} and {name}. */
    indicator: string;
    /** Purely visual, during a portal ride: {from}, {to}, {fromName}, {toName}. */
    transition: string;
    scrollHint: string;
    items: { id: WorldId; name: string; intro: string }[];
  };
  hero: {
    whoTitle: string;
    whoSub: string;
    /** The photo, the name of its button and of the button that closes the large photo. */
    portrait: { alt: string; open: string; close: string };
    leadStrong: string;
    leadRest: string;
    status: { text: string; waiting?: boolean }[];
    ctaPrimary: string;
    ctaSecondary: string;
    workflow: {
      name: string;
      context: string;
      badge: string;
      srDescription: string;
      /** `current`: the step the visitor is at (highlighted); `open`: still ahead (dashed). */
      nodes: { label: string; title: string; sub: string; state?: "current" | "open" }[];
      chips: string[];
    };
  };
  /** Short statement between hero and projects; words wrapped in *asterisks* are highlighted. */
  statement: { aria: string; kicker: string; text: string };
  projects: {
    path: string;
    title: string;
    intro: string;
    filterAria: string;
    filters: Record<FilterId, string>;
    shown: string;
    note: string;
    /** End of the shortened text on the cards of the phone stack. */
    more: string;
    liveDemo: string;
    sourceCode: string;
    cases: Record<CaseId, CaseText>;
    /** Texts of the horizontal gallery (motion step): hint, progress with {n}/{total}, help. */
    gallery: { hint: string; progress: string; srHint: string };
    /** Abstract flow of the agent systems (drawn instead of a screenshot). */
    agentFlow: { name: string; badge: string; steps: string[] };
    liveTicker: {
      logBar: string;
      logSteps: string;
      log: { title: string; text: string }[];
      buttons: { tech: string; result: string; privacy: string };
      dialogs: { tech: DialogText; result: DialogText; privacy: DialogText };
    };
    minis: Record<MiniId, MiniText>;
    miniLinks: { open: string; demo: string; code: string };
  };
  practice: {
    path: string;
    title: string;
    intro: string;
    modules: {
      tab: string;
      tool: string;
      title: string;
      text: string;
      chips: string[];
      link?: string;
    }[];
    /** Short verbatim passages from employment references, each linked to its PDF. */
    voices: {
      head: string;
      note: string;
      link: string;
      linkAria: string;
      items: { quote: string; source: string; doc: DocumentId }[];
    };
  };
  profile: {
    path: string;
    title: string;
    intro: string;
    /** Key facts for recruiters, shown as one row below the section head. */
    facts: { aria: string; items: { label: string; value: string }[] };
    /** Curriculum vitae as PDF (enabled once NEXT_PUBLIC_CV_FILE names the uploaded file). */
    cv: { label: string; unavailable: string };
    metrics: {
      label: string;
      value: string;
      unit?: string;
      from: string;
      to: string;
      width: string;
      text: string;
    }[];
    focus: { head: string; lead: string; text: string; button: string; dialog: DialogText };
    strengths: { head: string; items: string[] };
  };
  career: {
    path: string;
    title: string;
    intro: string;
    details: string;
    close: string;
    partOfRetraining: string;
    items: CareerItem[];
    /** Pinned scene above the commit graph: from production to software, told in three stations. */
    stage: { kicker: string; from: string; to: string; chapters: string[] };
  };
  skills: {
    path: string;
    title: string;
    intro: string;
    /** `below`: a second list in the same card. */
    groups: { head: string; items: string[]; below?: { head: string; items: string[] } }[];
    /** The stack as three layers, interface on top and data at the bottom. */
    layers: {
      aria: string;
      items: { id: "ui" | "logic" | "data"; name: string; sub: string; tools: string[] }[];
    };
  };
  credentials: {
    path: string;
    title: string;
    intro: string;
    gradeHead: string;
    grade: string;
    gradeLine1: string;
    gradeLine2: string;
    gradeGridAria: string;
    legendTop: string;
    legendGood: string;
    gradeButton: string;
    gradeDialog: {
      file: string;
      kicker: string;
      title: string;
      fieldCol: string;
      gradeCol: string;
    };
    /** `short`: at most three words for narrow places. */
    fields: { name: string; short: string; grade: string; top: boolean }[];
    tableCaption: string;
    colDocument: string;
    colIssuer: string;
    colActions: string;
    pdf: string;
    pdfAria: string;
    verify: string;
    verifyAria: string;
    unavailable: string;
    documents: Record<DocumentId, { title: string; issuer: string }>;
  };
  contact: {
    path: string;
    title: string;
    text: string;
    navAria: string;
    labels: {
      email: string;
      phone: string;
      github: string;
      linkedin: string;
      portfolio: string;
      cv: string;
    };
    cvValue: string;
    linkedinValue: string;
    portfolioValue: string;
  };
  footer: { privacy: string; imprint: string; legalNav: string };
  legal: {
    privacy: { kicker: string; title: string; description: string; blocks: RichBlock[] };
    imprint: { kicker: string; title: string; description: string; blocks: RichBlock[] };
  };
  scene: {
    title: string;
    imageAlt: string;
    frameTitle: string;
    planeAria: string;
    hitGroupAria: string;
    hitAria: Record<SectionId, string>;
    /** The one button of the scene: straight to the application, without the camera move. */
    direct: string;
    directAria: string;
    /** Hint in the dark room, its wording for screen readers, the name of the light switch. */
    switchHint: string;
    switchHintSr: string;
    switchAria: string;
    /** Loading screen of the starting monitor. */
    loading: string;
    /** Scroll hint below the monitor (visible) and its full wording for screen readers. */
    enterHint: string;
    enterHintSr: string;
    langAria: string;
    brandAria: string;
  };
}
