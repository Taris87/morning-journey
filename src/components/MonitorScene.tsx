"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/types";
import { LOCALES } from "@/lib/i18n";
import {
  MONITOR,
  MONITOR_SECTIONS,
  NAVIGATE_MESSAGE,
  SCENE,
  monitorMatrix,
  zoomToRect,
} from "@/lib/monitor";
import type { NavigateMessage } from "@/lib/monitor";
import { coverScene } from "@/lib/scene-frame";
import type { SectionId } from "@/lib/sections";
import { prefersReducedMotion } from "@/motion/env";
import { startSceneEntry } from "@/motion/scene-entry";
import { startSceneParallax, type SceneParallax } from "@/motion/scene-parallax";
import { useShowcase } from "./ShowcaseProvider";

/*
 * The scene is built from three layers of the same photograph:
 *  - plate:      the room without the objects at the front left (monitor, desk, wall),
 *  - foreground: desk lamp, diffuser, glass and mug, cut out with transparency,
 *  - night:      the complete scene with every light switched off (until someone switches it on).
 * All three share the coordinate system of the original 1672 × 941 photo, so the projection of
 * the monitor (MONITOR/SCENE in lib/monitor.ts) is unchanged.
 */
const SCENE_DIR = "/scene";
const PLATE = `${SCENE_DIR}/desk-plate`;
const NIGHT = `${SCENE_DIR}/desk-night`;
const FOREGROUND = `${SCENE_DIR}/desk-foreground`;
// Blurred backdrop: the plate in the best format the browser supports.
const SCENE_BACKDROP = `image-set(url("${PLATE}.avif") type("image/avif"), url("${PLATE}.webp") type("image/webp"), url("${PLATE}.jpg") type("image/jpeg"))`;

/** The scene: everything off, the lamp on, the computer starting (loading screen), all on. */
type Power = "off" | "lamp" | "boot" | "on";

// Switching on, in milliseconds: the lamp lights the room at once (no flicker), then the monitor
// starts, shows its loading screen at least that long, and at most until the patience ends.
const SWITCH_ON = { lamp: 450, boot: 2300, bootPatience: 5000, reveal: 700 } as const;
// The lamp waits this long for the pictures of the lit room.
const PICTURE_PATIENCE = 900;
// A scroll gesture that switched the light on ends with a pause; only the next one enters.
const GESTURE_PAUSE = 250;
const GESTURE_PATIENCE = 700;
// Camera move into the monitor and back (matches the transitions in scene.css).
const ZOOM_IN_MS = 720;
const ZOOM_OUT_MS = 820;
// One pass of the steam above the mug (matches `scene-steam` in scene.css).
const STEAM_MS = 5200;

// The light is switched on once per page load; coming back from the application it is still on.
let switchedOn = false;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function PowerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 3.5v8M6.8 6.9a7.4 7.4 0 1 0 10.4 0" />
    </svg>
  );
}

/** Resolves true when every image is decoded, false after `patience` milliseconds. */
function imagesReady(images: (HTMLImageElement | null)[], patience: number): Promise<boolean> {
  const decoded = Promise.all(
    // Always decode: a picture that is only loaded would appear a moment after the others.
    images.map((image) => (image ? image.decode() : Promise.reject(new Error("missing image")))),
  ).then(
    () => true,
    () => false,
  );
  return Promise.race([decoded, wait(patience).then(() => false)]);
}

/**
 * Desk scene shown as the start view on desktops. The application runs in an iframe
 * (/[lang]/monitor) that is projected onto the photographed monitor with a fixed matrix3d; the
 * photo fills the window without bands (coverScene), and monitor projection and hit areas share
 * its scale and origin. The room is dark at first: a click (or the first scroll gesture) switches
 * the lamp and the computer on, which starts with a loading screen. The layers shift slightly with
 * the pointer. Scrolling down (wheel, arrow down, Page Down, Space, a swipe, or the wheel over the
 * monitor) then runs the camera move into the monitor once (enterApplication); the button in the
 * corner opens the application directly at any time. With reduced motion the scene is lit from the
 * start and the switch happens without the camera move. Images and iframe are only requested when
 * the desktop condition is met.
 */
export function MonitorScene({
  locale,
  text,
  navLabels,
}: {
  locale: string;
  text: Dictionary["scene"];
  navLabels: Record<SectionId, string>;
}) {
  const showcase = useShowcase();
  const active = Boolean(showcase?.available);
  const registerTransition = showcase?.registerTransition;
  const enterApplication = showcase?.enterApplication;
  const inScene = showcase?.mode === "showcase";
  // The light switch: what state it is in, and how to use or skip it.
  const lightsRef = useRef<{
    phase: "dark" | "starting" | "lit";
    byScroll: boolean;
    litAt: number;
    switchOn: (byScroll: boolean) => void;
    finish: () => void;
  } | null>(null);
  const lastGestureRef = useRef(0);
  const frameLoadedRef = useRef(false);
  const roomRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const nightRef = useRef<HTMLImageElement>(null);
  const foregroundRef = useRef<HTMLImageElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const parallaxRef = useRef<SceneParallax | null>(null);
  const [power, setPower] = useState<Power>("off");
  const [intro, setIntro] = useState(false);
  // Unknown until the page has decided whether the room starts dark, so no hint flashes.
  const [room, setRoom] = useState<"unknown" | "dark" | "lit">("unknown");
  const [steam, setSteam] = useState(false);

  const updateScale = useCallback(() => {
    const room = roomRef.current;
    const stage = stageRef.current;
    const plane = planeRef.current;
    if (!room || !stage || !plane) return;

    const roomWidth = room.clientWidth;
    const roomHeight = room.clientHeight;
    const compact = window.matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)").matches;
    // Portrait windows show the whole photo across the width (the room takes its aspect ratio);
    // every other window is filled edge to edge with the monitor kept in view.
    const frame = compact
      ? {
          scale: roomWidth / SCENE.width,
          width: roomWidth,
          height: roomHeight,
          left: 0,
          top: 0,
        }
      : coverScene(roomWidth, roomHeight);

    // The stage is the box of the photo inside the room; everything in it shares its origin.
    stage.style.width = `${frame.width}px`;
    stage.style.height = `${frame.height}px`;
    stage.style.left = `${frame.left}px`;
    stage.style.top = `${frame.top}px`;
    plane.style.transform = monitorMatrix(frame.scale, 0, 0);
  }, []);

  useEffect(() => {
    if (!active) return;
    updateScale();
    const frame = requestAnimationFrame(updateScale);
    const room = roomRef.current;
    const observer = "ResizeObserver" in window ? new ResizeObserver(updateScale) : null;
    if (room) observer?.observe(room);
    window.addEventListener("resize", updateScale, { passive: true });
    window.addEventListener("orientationchange", updateScale, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", updateScale);
      window.removeEventListener("orientationchange", updateScale);
    };
  }, [active, updateScale]);

  useEffect(() => {
    if (showcase?.mode === "showcase") updateScale();
  }, [showcase?.mode, updateScale]);

  // Depth: the layers follow the pointer.
  useEffect(() => {
    const room = roomRef.current;
    const stage = stageRef.current;
    if (!active || !room || !stage) return;
    const parallax = startSceneParallax(room, stage);
    parallaxRef.current = parallax;
    return () => {
      parallaxRef.current = null;
      parallax.stop();
    };
  }, [active]);

  // The light switch: dark room, the lamp, the starting computer, the application.
  useEffect(() => {
    if (!active) return;
    const startsInScene = document.documentElement.getAttribute("data-mode") === "showcase";
    let stopped = false;
    const timers: number[] = [];
    const later = (run: () => void, ms: number) => timers.push(window.setTimeout(run, ms));

    const lights: NonNullable<typeof lightsRef.current> = {
      phase: "dark",
      byScroll: false,
      litAt: 0,
      finish: () => {
        if (stopped || lights.phase === "lit") return;
        lights.phase = "lit";
        lights.litAt = performance.now();
        switchedOn = true;
        timers.forEach((timer) => window.clearTimeout(timer));
        setRoom("lit");
        setPower("on");
        setIntro(false);
        parallaxRef.current?.setDepth(1);
      },
      switchOn: (byScroll) => {
        if (stopped || lights.phase !== "dark") return;
        lights.phase = "starting";
        lights.byScroll = byScroll;
        setRoom("lit");
        void imagesReady([plateRef.current, foregroundRef.current], PICTURE_PATIENCE).then(() => {
          if (stopped || lights.phase !== "starting") return;
          setIntro(true);
          setPower("lamp");
          parallaxRef.current?.setDepth(1);
          later(() => {
            setPower("boot");
            setSteam(true);
            const bootedAt = performance.now();
            // The application appears when the loading screen has run and the monitor is loaded.
            const reveal = () => {
              const waited = performance.now() - bootedAt;
              if (!frameLoadedRef.current && waited < SWITCH_ON.bootPatience) {
                later(reveal, 100);
                return;
              }
              setPower("on");
              later(lights.finish, SWITCH_ON.reveal);
            };
            later(reveal, SWITCH_ON.boot);
          }, SWITCH_ON.lamp);
        });
      },
    };
    lightsRef.current = lights;

    // Lit from the start: after a visit of the application, on deep links, with reduced motion.
    const lit = switchedOn || !startsInScene || prefersReducedMotion();
    later(lit ? lights.finish : () => setRoom("dark"), 0);

    return () => {
      stopped = true;
      lightsRef.current = null;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [active]);

  // Whoever opens the application in the dark finds the room lit on the way back.
  useEffect(() => {
    if (active && !inScene) lightsRef.current?.finish();
  }, [active, inScene]);

  // Scroll entry: in the dark the first downward gesture switches the light on; the next one (or
  // the first one after a click) flies into the monitor, once per visit of the scene.
  useEffect(() => {
    if (!active || !inScene || !enterApplication) return;
    return startSceneEntry(
      () => {
        const lights = lightsRef.current;
        const now = performance.now();
        const sameGesture = now - lastGestureRef.current < GESTURE_PAUSE;
        lastGestureRef.current = now;
        if (!lights) return false;
        if (lights.phase === "dark") {
          lights.switchOn(true);
          return false;
        }
        if (lights.byScroll) {
          if (lights.phase !== "lit") return false;
          if (sameGesture && now - lights.litAt < GESTURE_PATIENCE) return false;
        }
        lights.finish();
        return enterApplication();
      },
      // Only the monitor of this scene may forward the gesture.
      (event) =>
        event.origin === window.location.origin &&
        event.source !== null &&
        event.source === frameRef.current?.contentWindow,
    );
  }, [active, inScene, enterApplication]);

  // The steam above the mug rises once and then rests.
  useEffect(() => {
    if (!steam) return;
    const timer = window.setTimeout(() => setSteam(false), STEAM_MS);
    return () => window.clearTimeout(timer);
  }, [steam]);

  // Camera move for opening the application ("in") and for returning to the scene ("out").
  useEffect(() => {
    if (!active || !registerTransition) return;
    const closeUp = () => {
      const room = roomRef.current;
      const plane = planeRef.current;
      if (!room || !plane) return "";
      updateScale();
      const zoom = zoomToRect(room.getBoundingClientRect(), plane.getBoundingClientRect());
      return `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`;
    };
    registerTransition(async (direction) => {
      const room = roomRef.current;
      if (!room) return;
      if (direction === "in") {
        room.classList.add("is-zooming");
        room.style.transform = closeUp();
        await wait(ZOOM_IN_MS);
        // The application has taken over by the next frame; put the camera back for later.
        requestAnimationFrame(() => {
          room.classList.remove("is-zooming");
          room.style.transform = "";
        });
        return;
      }
      room.classList.remove("is-zooming", "is-zooming-out");
      room.style.transform = closeUp();
      void room.offsetWidth;
      room.classList.add("is-zooming-out");
      room.style.transform = "";
      setSteam(true);
      await wait(ZOOM_OUT_MS);
      room.classList.remove("is-zooming-out");
    });
    return () => registerTransition(null);
  }, [active, registerTransition, updateScale]);

  const navigate = (target: SectionId) => {
    const message: NavigateMessage = { type: NAVIGATE_MESSAGE, target };
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  };

  const stageClass = ["scene-stage", intro ? "is-intro" : "", steam ? "is-steaming" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      id="showcase-home"
      className="showcase-home"
      aria-labelledby="showcase-title"
      data-scene=""
    >
      <h1 className="sr-only" id="showcase-title">
        {text.title}
      </h1>
      {/* Only a few quiet marks around the photo: brand, language, one button, scroll hint. */}
      <a className="showcase-brand scene-chrome" href="#showcase-home">
        SC<span aria-hidden="true">.</span>
        <span className="sr-only"> – {text.brandAria}</span>
      </a>
      <p className="showcase-lang scene-chrome">
        {LOCALES.map((code, index) => (
          <Fragment key={code}>
            {index > 0 ? <span aria-hidden="true"> · </span> : null}
            {code === locale ? (
              <span aria-hidden="true">{code.toUpperCase()}</span>
            ) : (
              // Full page load on purpose: the scene starts again in the other language.
              <a
                className="showcase-language"
                href={`/${code}`}
                hrefLang={code}
                lang={code}
                title={text.langAria}
              >
                {code.toUpperCase()}
                <span className="sr-only"> – {text.langAria}</span>
              </a>
            )}
          </Fragment>
        ))}
      </p>

      <div
        className="showcase-room"
        ref={roomRef}
        data-power={power}
        style={active ? { ["--scene-url" as string]: SCENE_BACKDROP } : undefined}
      >
        <div className={stageClass} ref={stageRef} data-power={power}>
          <div className="scene-camera">
            {active ? (
              // Plain <picture> elements on purpose: the layers are positioned in exact pixels.
              <picture>
                <source srcSet={`${PLATE}.avif`} type="image/avif" />
                <source srcSet={`${PLATE}.webp`} type="image/webp" />
                <img
                  ref={plateRef}
                  className="showcase-scene"
                  src={`${PLATE}.jpg`}
                  alt={text.imageAlt}
                  width={SCENE.width}
                  height={SCENE.height}
                  fetchPriority="high"
                  decoding="sync"
                  draggable={false}
                  onLoad={updateScale}
                />
              </picture>
            ) : null}
            {/* Light of the running monitor on the desk. */}
            <span className="scene-glow" aria-hidden="true" />
            <div
              className="monitor-plane"
              ref={planeRef}
              role="group"
              aria-label={text.planeAria}
              style={{ width: MONITOR.width, height: MONITOR.height }}
            >
              {active ? (
                <iframe
                  key={locale}
                  ref={frameRef}
                  className="monitor-frame"
                  src={`/${locale}/monitor`}
                  title={text.frameTitle}
                  loading="eager"
                  referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads allow-top-navigation-by-user-activation"
                  tabIndex={0}
                  width={MONITOR.width}
                  height={MONITOR.height}
                  onLoad={() => {
                    frameLoadedRef.current = true;
                    updateScale();
                    requestAnimationFrame(updateScale);
                  }}
                />
              ) : null}
              {/* Loading screen of the starting computer, then the sweep of light above it. */}
              <div className="monitor-loading" aria-hidden="true">
                <p>
                  <i />
                  steven.cleveland
                </p>
                <span className="monitor-loading-bar" />
                <small>{text.loading}</small>
              </div>
              <span className="monitor-boot" aria-hidden="true" />
              <div
                className="monitor-nav-hitarea"
                role="group"
                aria-label={text.hitGroupAria}
                style={{
                  left: MONITOR.nav.left,
                  top: MONITOR.nav.top,
                  width: MONITOR.nav.width,
                  height: MONITOR.nav.height,
                  gridTemplateColumns: `repeat(${MONITOR.nav.columns}, minmax(0, 1fr))`,
                }}
              >
                {MONITOR_SECTIONS.map((id) => (
                  <button
                    key={id}
                    className="monitor-nav-hit"
                    type="button"
                    data-target={id}
                    aria-label={text.hitAria[id]}
                    title={navLabels[id]}
                    onClick={() => navigate(id)}
                  />
                ))}
              </div>
              <div className="monitor-reflection" aria-hidden="true" />
            </div>
          </div>
          {active ? (
            <div className="scene-foreground" aria-hidden="true">
              <picture>
                <source srcSet={`${FOREGROUND}.avif`} type="image/avif" />
                <source srcSet={`${FOREGROUND}.webp`} type="image/webp" />
                <img
                  ref={foregroundRef}
                  src={`${FOREGROUND}.png`}
                  alt=""
                  width={912}
                  height={1260}
                  decoding="sync"
                  draggable={false}
                />
              </picture>
              <span className="scene-steam">
                <i />
                <i />
                <i />
              </span>
            </div>
          ) : null}
          {active ? (
            <picture className="scene-night">
              <source srcSet={`${NIGHT}.avif`} type="image/avif" />
              <source srcSet={`${NIGHT}.webp`} type="image/webp" />
              <img
                ref={nightRef}
                src={`${NIGHT}.jpg`}
                alt=""
                width={SCENE.width}
                height={SCENE.height}
                fetchPriority="high"
                decoding="async"
                draggable={false}
              />
            </picture>
          ) : null}
          {room === "dark" ? (
            // What can be switched on: the lamp, and the standby light of the monitor.
            <div className="scene-marks" aria-hidden="true">
              <span className="scene-mark-lamp">
                <PowerIcon />
              </span>
              <span className="scene-mark-standby" />
            </div>
          ) : null}
        </div>
        {room === "dark" ? (
          <button
            className="scene-switch"
            type="button"
            aria-label={text.switchAria}
            onClick={() => lightsRef.current?.switchOn(false)}
          />
        ) : null}
      </div>

      <p className="showcase-hint scene-chrome" role="status" data-room={room}>
        {room === "dark" ? (
          <>
            <span className="showcase-power" aria-hidden="true">
              <PowerIcon />
            </span>
            <span aria-hidden="true">{text.switchHint}</span>
            <span className="sr-only">{text.switchHintSr}</span>
          </>
        ) : (
          <>
            <span className="showcase-mouse" aria-hidden="true" />
            <span aria-hidden="true">{text.enterHint}</span>
            <span className="sr-only">{text.enterHintSr}</span>
          </>
        )}
      </p>
      <button
        className="showcase-primary scene-chrome"
        id="showcase-open"
        type="button"
        aria-label={text.directAria}
        onClick={() => showcase?.openApplication()}
      >
        <span>{text.direct}</span>
        <b aria-hidden="true">↗</b>
      </button>
    </section>
  );
}
