import type { StaticImageData } from "next/image";
import agenten from "@/assets/projects/agenten.webp";
import bewerbung from "@/assets/projects/bewerbung.png";
import blockhaus from "@/assets/projects/blockhaus.png";
import casecobra from "@/assets/projects/casecobra.png";
import iphone from "@/assets/projects/iphone.png";
import liveTicker from "@/assets/projects/live-ticker.png";
import myportfolio from "@/assets/projects/myportfolio.png";
import pacman from "@/assets/projects/pacman.png";
import quizapp from "@/assets/projects/quizapp.png";
import rechenapp from "@/assets/projects/rechenapp.png";
import touren from "@/assets/projects/touren.webp";
import vital from "@/assets/projects/vital.png";
import vocabularytrainer from "@/assets/projects/vocabularytrainer.png";
import type { CaseId, MiniId, ProjectCategory } from "./types";

/** Crop of a picture to the 16:10 of a card: object-position plus an optional zoom around an origin. */
export interface ShotCrop {
  position?: string;
  zoom?: number;
  origin?: string;
}

export interface CaseProject {
  id: CaseId;
  category: ProjectCategory;
  image: StaticImageData;
  crop?: ShotCrop;
  /** An illustration instead of a screenshot: shown without the drawn browser bar. */
  illustration?: boolean;
  /** The card crops a lot of the picture: the details show all of it. */
  whole?: boolean;
  /** Source line on the picture, such as the one a map needs. */
  credit?: string;
  /** The steps of the project as text: the process log or the agent flow (in the details). */
  panel?: "log" | "flow";
  browserUrl?: string;
  demo?: string;
  code?: string;
}

export interface MiniProject {
  id: MiniId;
  category: ProjectCategory;
  image: StaticImageData;
  crop: ShotCrop;
  /** Single "open" link (MyPortfolio) instead of demo/code. */
  open?: string;
  demo?: string;
  code?: string;
}

export const PORTFOLIO_URL = "https://taris87.github.io/MyPortfolio/";

/** Main places: the larger projects, as full case studies (numbered in this order). */
export const CASES: CaseProject[] = [
  // The client workflow stays private; the screenshot comes from the public page that shows the
  // flow with made-up data.
  {
    id: "live-ticker",
    category: "praxis",
    image: liveTicker,
    crop: { position: "20% 50%", zoom: 1.27, origin: "29% 72%" },
    whole: true,
    panel: "log",
    browserUrl: "taris87.github.io/n8n-live-ticker-dataflow",
    demo: "https://taris87.github.io/n8n-live-ticker-dataflow/",
    code: "https://github.com/Taris87/n8n-live-ticker-dataflow",
  },
  // Public, cleaned-up version of the client project; the screenshot shows the planning of one
  // test vehicle, cropped to its tours, the map and the offers. The web app runs locally only, so
  // there is no live demo.
  {
    id: "touren",
    category: "fullstack",
    image: touren,
    crop: { position: "50% 41%" },
    whole: true,
    credit: "Protomaps © OpenStreetMap",
    browserUrl: "localhost:8001/planung",
    code: "https://github.com/Taris87/dispo-assistent",
  },
  // Private repositories: an illustration and the abstract flow instead of a screenshot.
  { id: "agenten", category: "ki", image: agenten, illustration: true, panel: "flow" },
  {
    id: "casecobra",
    category: "fullstack",
    image: casecobra,
    crop: { position: "50% 20%" },
    browserUrl: "casecobra-dev-clone.vercel.app",
    demo: "https://casecobra-dev-clone.vercel.app/",
    code: "https://github.com/Taris87/casecobra-dev-clone",
  },
  {
    id: "blockhaus",
    category: "web",
    image: blockhaus,
    crop: { position: "50% 30%" },
    browserUrl: "taris87.github.io/bernds-blockhaus-website",
    demo: "https://taris87.github.io/bernds-blockhaus-website/",
    code: "https://github.com/Taris87/bernds-blockhaus-website",
  },
  {
    id: "vital",
    category: "web",
    image: vital,
    crop: { position: "50% 40%" },
    browserUrl: "taris87.github.io/LandingPageVital",
    demo: "https://taris87.github.io/LandingPageVital/",
    code: "https://github.com/Taris87/LandingPageVital",
  },
  // Real screenshot of the first world (production build, 1440 × 900); no public link yet.
  { id: "bewerbung", category: "web", image: bewerbung, crop: { position: "50% 0%" } },
];

/** Secondary places: smaller learning projects and experiments as compact cards. */
export const MINIS: MiniProject[] = [
  {
    id: "vocabularytrainer",
    category: "lern",
    image: vocabularytrainer,
    crop: { zoom: 1.9, origin: "50% 50%" },
    demo: "https://taris87.github.io/VocabularyTrainer/",
    code: "https://github.com/Taris87/VocabularyTrainer",
  },
  {
    id: "quizapp",
    category: "lern",
    image: quizapp,
    crop: { zoom: 1.25, origin: "0% 0%" },
    demo: "https://taris87.github.io/QuizApp/",
    code: "https://github.com/Taris87/QuizApp",
  },
  {
    id: "myportfolio",
    category: "lern",
    image: myportfolio,
    crop: { position: "50% 0%" },
    open: PORTFOLIO_URL,
  },
  {
    id: "pacman",
    category: "exp",
    image: pacman,
    crop: { zoom: 1.7, origin: "50% 38%" },
    demo: "https://taris87.github.io/Pac-Man-OldSchool/",
    code: "https://github.com/Taris87/Pac-Man-OldSchool",
  },
  {
    id: "rechenapp",
    category: "exp",
    image: rechenapp,
    crop: { zoom: 2, origin: "50% 50%" },
    demo: "https://taris87.github.io/rechnen-app/",
    code: "https://github.com/Taris87/rechnen-app",
  },
  {
    id: "iphone",
    category: "exp",
    image: iphone,
    crop: { zoom: 2.1, origin: "50% 40%" },
    demo: "https://taris87.github.io/iphone_ios/",
    code: "https://github.com/Taris87/iphone_ios",
  },
];
