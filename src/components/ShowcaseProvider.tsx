"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DESKTOP_SCENE_QUERY } from "@/lib/monitor";
import { prefersReducedMotion } from "@/motion/env";

type Mode = "showcase" | "app";

/**
 * Camera move of the desk scene. "in" resolves when the monitor fills the view (the application
 * takes over then), "out" starts from that close-up and resolves when the scene is at rest.
 */
export type SceneTransition = (direction: "in" | "out") => Promise<void>;

interface ShowcaseState {
  /** True when the desk scene is available (desktop with fine pointer). */
  available: boolean;
  mode: Mode;
  /**
   * Opens the application with the camera move into the monitor (scroll entry of the scene).
   * Returns false when nothing happened because a camera move is still running.
   */
  enterApplication: () => boolean;
  /** Opens the application at once, without the camera move (the button of the scene). */
  openApplication: () => void;
  returnToMonitor: () => void;
  /** The scene registers its camera move here; null removes it again. */
  registerTransition: (transition: SceneTransition | null) => void;
}

const ShowcaseContext = createContext<ShowcaseState | null>(null);

export function useShowcase(): ShowcaseState | null {
  return useContext(ShowcaseContext);
}

/** Time the veil needs to clear after the mode has changed (see `.mode-veil` in scene.css). */
const VEIL_MS = 380;

function hashTarget(): HTMLElement | null {
  let id = window.location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // keep the raw value
  }
  return id && id !== "showcase-home" ? document.getElementById(id) : null;
}

function pushUrl(url: string) {
  try {
    window.history.pushState(null, "", url);
  } catch {
    // ignore: history is not available in every context
  }
}

/** Phase of the camera move, mirrored on <html data-mode-motion> for the veil and the chrome. */
function setMotion(phase: "in" | "settle" | "out-start" | "out" | null) {
  const root = document.documentElement;
  if (phase) root.dataset.modeMotion = phase;
  else delete root.dataset.modeMotion;
}

/**
 * Owns the start-page mode: the desk scene ("showcase") or the application ("app"). The mode is
 * mirrored on <html data-mode>, which the boot script may already have set before hydration.
 * Switching by button runs the scene's camera move; history navigation and reduced motion
 * switch at once.
 */
export function ShowcaseProvider({ children }: { children: ReactNode }) {
  const [available, setAvailable] = useState(false);
  const [mode, setMode] = useState<Mode>("app");
  const transition = useRef<SceneTransition | null>(null);
  const moving = useRef(false);

  const applyMode = useCallback((next: Mode) => {
    const root = document.documentElement;
    if (next === "showcase") root.setAttribute("data-mode", "showcase");
    else root.removeAttribute("data-mode");
    setMode(next);
  }, []);

  const enter = useCallback(
    (fromHistory: boolean) => {
      applyMode("app");
      if (!fromHistory) pushUrl("#inhalt");
      document.querySelector<HTMLElement>(".app-shell .brand")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    },
    [applyMode],
  );

  const back = useCallback(
    (fromHistory: boolean) => {
      if (!window.matchMedia(DESKTOP_SCENE_QUERY).matches) return;
      applyMode("showcase");
      if (!fromHistory) pushUrl(window.location.pathname + window.location.search);
      window.scrollTo(0, 0);
      document.getElementById("showcase-open")?.focus({ preventScroll: true });
    },
    [applyMode],
  );

  /** Scroll entry: fly into the monitor, then show the application (reduced motion: at once). */
  const enterWithCamera = useCallback(() => {
    const run = transition.current;
    const inScene = document.documentElement.getAttribute("data-mode") === "showcase";
    if (moving.current) return false;
    if (!run || !inScene || prefersReducedMotion()) {
      enter(false);
      return true;
    }
    moving.current = true;
    setMotion("in");
    void run("in")
      .catch(() => undefined)
      .then(() => {
        enter(false);
        setMotion("settle");
        window.setTimeout(() => {
          setMotion(null);
          moving.current = false;
        }, VEIL_MS);
      });
    return true;
  }, [enter]);

  /** Button "straight to the application": switch without the camera move. */
  const enterDirect = useCallback(() => {
    if (!moving.current) enter(false);
  }, [enter]);

  /** Button "monitor start view": show the scene in close-up and pull the camera back. */
  const backWithCamera = useCallback(() => {
    if (moving.current || !window.matchMedia(DESKTOP_SCENE_QUERY).matches) return;
    const run = transition.current;
    if (!run || prefersReducedMotion()) {
      back(false);
      return;
    }
    moving.current = true;
    setMotion("out-start");
    back(false);
    requestAnimationFrame(() => {
      setMotion("out");
      void run("out")
        .catch(() => undefined)
        .then(() => {
          setMotion(null);
          moving.current = false;
        });
    });
  }, [back]);

  const registerTransition = useCallback((next: SceneTransition | null) => {
    transition.current = next;
  }, []);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_SCENE_QUERY);
    const root = document.documentElement;
    if (!media.matches) root.removeAttribute("data-mode");
    // Synchronise with the boot script's decision once after hydration.
    /* eslint-disable react-hooks/set-state-in-effect */
    setAvailable(media.matches);
    setMode(root.getAttribute("data-mode") === "showcase" ? "showcase" : "app");
    /* eslint-enable react-hooks/set-state-in-effect */

    const onMediaChange = (event: MediaQueryListEvent) => {
      setAvailable(event.matches);
      if (!event.matches && root.getAttribute("data-mode") === "showcase") enter(false);
    };
    // Back/forward and deep links switch between the scene and the application.
    const onPopState = () => {
      if (!media.matches) return;
      const target = hashTarget();
      const inApp = root.getAttribute("data-mode") !== "showcase";
      if (target && !inApp) {
        enter(true);
        if (target.id !== "inhalt") target.scrollIntoView();
      } else if (!target && inApp) {
        back(true);
      }
    };
    media.addEventListener("change", onMediaChange);
    window.addEventListener("popstate", onPopState);
    return () => {
      media.removeEventListener("change", onMediaChange);
      window.removeEventListener("popstate", onPopState);
      root.removeAttribute("data-mode");
      setMotion(null);
    };
  }, [enter, back]);

  const value = useMemo<ShowcaseState>(
    () => ({
      available,
      mode,
      enterApplication: enterWithCamera,
      openApplication: enterDirect,
      returnToMonitor: backWithCamera,
      registerTransition,
    }),
    [available, mode, enterWithCamera, enterDirect, backWithCamera, registerTransition],
  );

  return (
    <ShowcaseContext.Provider value={value}>
      {children}
      {/* Covers the switch between scene and application during the camera move. */}
      <div className="mode-veil" aria-hidden="true" />
    </ShowcaseContext.Provider>
  );
}
