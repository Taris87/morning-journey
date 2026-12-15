/**
 * Scroll entry of the desk scene: the first gesture that would move the page down (mouse wheel,
 * arrow down, Page Down, Space, a swipe up) opens the application once. This is the only place
 * where the page reacts to scrolling with something other than scrolling, and only for this one
 * gesture; everywhere else the native scroll physics stay untouched.
 */

/** Message the monitor route (inside the iframe) sends when the visitor scrolls over it. */
export const ENTER_MESSAGE = "portfolio-enter";

export type EnterMessage = { type: typeof ENTER_MESSAGE };

const ENTRY_KEYS = new Set(["ArrowDown", "PageDown", " ", "Spacebar"]);

/** Distance in pixels a finger has to travel upwards to count as a swipe. */
export const SWIPE_DISTANCE = 40;

interface Modifiers {
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

export function hasModifier(event: Modifiers): boolean {
  return event.ctrlKey || event.altKey || event.metaKey || event.shiftKey;
}

// Elements that use every one of the entry keys themselves (typing, choosing, playing media).
const KEY_CONSUMERS =
  'input, textarea, select, iframe, video, audio, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="slider"], [role="listbox"], [role="combobox"], [role="menu"], [role="spinbutton"]';
// Elements that are activated with Space.
const SPACE_CONSUMERS =
  'button, summary, [role="button"], [role="checkbox"], [role="switch"], [role="tab"], [role="radio"], [role="option"]';

/** True when the focused element needs the key itself (Space on a button, arrows in a field). */
export function keyBelongsToControl(target: Element | null, key: string): boolean {
  if (!target) return false;
  if (target.closest(KEY_CONSUMERS)) return true;
  return (key === " " || key === "Spacebar") && Boolean(target.closest(SPACE_CONSUMERS));
}

interface KeyLike extends Modifiers {
  key: string;
  defaultPrevented: boolean;
  target: EventTarget | null;
}

export function isEntryKey(event: KeyLike): boolean {
  if (!ENTRY_KEYS.has(event.key) || event.defaultPrevented || hasModifier(event)) return false;
  const target =
    typeof Element !== "undefined" && event.target instanceof Element ? event.target : null;
  return !keyBelongsToControl(target, event.key);
}

interface WheelLike extends Modifiers {
  deltaX: number;
  deltaY: number;
}

/** A downward turn of the wheel (or two-finger scroll); zoom and sideways scrolling are ignored. */
export function isEntryWheel(event: WheelLike): boolean {
  return (
    event.deltaY > 0 && Math.abs(event.deltaY) >= Math.abs(event.deltaX) && !hasModifier(event)
  );
}

/** A finger that moved upwards far enough (the page would scroll down). */
export function isEntrySwipe(startY: number, currentY: number): boolean {
  return startY - currentY >= SWIPE_DISTANCE;
}

export function isEnterMessage(data: unknown): data is EnterMessage {
  return (
    typeof data === "object" &&
    data !== null &&
    (data as Record<string, unknown>).type === ENTER_MESSAGE
  );
}

// The rest of a wheel gesture (momentum of a trackpad or a free-spinning wheel) is swallowed so
// the application starts at its top: everything while the camera move runs, afterwards only
// events that follow each other closely, and at the latest GESTURE_TAIL after the move.
const GESTURE_GAP = 220;
const GESTURE_TAIL = 500;

/** True while the camera move between scene and application runs (see ShowcaseProvider). */
const cameraMoving = () => document.documentElement.hasAttribute("data-mode-motion");

/** Keeps the remaining events of the wheel gesture from scrolling the page that comes next. */
export function swallowWheelGesture(): void {
  let last = performance.now();
  // End of the camera move (or of the switch without one), once it has been seen.
  let settled = cameraMoving() ? 0 : last;
  let timer = 0;
  const over = () => {
    const now = performance.now();
    if (cameraMoving()) return false;
    if (!settled) settled = now;
    return now - last > GESTURE_GAP || now - settled > GESTURE_TAIL;
  };
  const stop = () => {
    window.clearTimeout(timer);
    window.removeEventListener("wheel", onWheel);
  };
  const check = () => {
    if (over()) stop();
    else timer = window.setTimeout(check, 80);
  };
  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || over()) {
      stop();
      return;
    }
    last = performance.now();
    event.preventDefault();
  };
  window.addEventListener("wheel", onWheel, { passive: false });
  timer = window.setTimeout(check, 80);
}

/** Keeps the auto-repeat of a held key from scrolling the page that comes next. */
function swallowKeyRepeat(key: string): void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === key && event.repeat) event.preventDefault();
  };
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key !== key) return;
    window.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("keyup", onKeyUp, true);
  };
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);
}

/**
 * Listens for the entry gestures on the window and calls `onEnter` once it has accepted one
 * (`onEnter` returns false while a camera move is still running). `accept` filters the
 * monitor's forwarded messages (source and origin are checked by the caller). Returns the cleanup.
 */
export function startSceneEntry(
  onEnter: () => boolean,
  accept: (event: MessageEvent) => boolean,
): () => void {
  let done = false;
  let touchStart: number | null = null;

  const enter = () => {
    if (done || !onEnter()) return false;
    done = true;
    return true;
  };
  const onWheel = (event: WheelEvent) => {
    if (done || !isEntryWheel(event)) return;
    event.preventDefault();
    if (enter()) swallowWheelGesture();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (done || !isEntryKey(event)) return;
    event.preventDefault();
    if (enter()) swallowKeyRepeat(event.key);
  };
  const onTouchStart = (event: TouchEvent) => {
    touchStart = event.touches.length === 1 ? (event.touches[0]?.clientY ?? null) : null;
  };
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (done || touchStart === null || !touch) return;
    if (isEntrySwipe(touchStart, touch.clientY)) {
      touchStart = null;
      enter();
    }
  };
  const onMessage = (event: MessageEvent) => {
    if (done || !isEnterMessage(event.data) || !accept(event)) return;
    if (enter()) swallowWheelGesture();
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: true });
  window.addEventListener("message", onMessage);
  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("message", onMessage);
  };
}

/**
 * Inside the embedded monitor route: a downward wheel turn or entry key is handed to the scene
 * (which opens the application) instead of scrolling the small page in the monitor.
 */
export function forwardEntryToParent(): () => void {
  if (typeof window === "undefined" || window.parent === window) return () => {};
  const send = () => {
    const message: EnterMessage = { type: ENTER_MESSAGE };
    window.parent.postMessage(message, window.location.origin);
  };
  const onWheel = (event: WheelEvent) => {
    if (!isEntryWheel(event)) return;
    event.preventDefault();
    send();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!isEntryKey(event)) return;
    event.preventDefault();
    send();
  };
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKeyDown);
  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKeyDown);
  };
}
