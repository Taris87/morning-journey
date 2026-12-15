import { describe, expect, it } from "vitest";
import {
  ENTER_MESSAGE,
  SWIPE_DISTANCE,
  isEnterMessage,
  isEntryKey,
  isEntrySwipe,
  isEntryWheel,
} from "./scene-entry";

const none = { ctrlKey: false, altKey: false, metaKey: false, shiftKey: false };
const key = (name: string, extra: Partial<typeof none> = {}) => ({
  ...none,
  ...extra,
  key: name,
  defaultPrevented: false,
  target: null,
});

describe("scroll entry of the desk scene", () => {
  it("enters on the keys that move a page down", () => {
    for (const name of ["ArrowDown", "PageDown", " "]) expect(isEntryKey(key(name))).toBe(true);
    for (const name of ["ArrowUp", "PageUp", "Enter", "Tab", "End", "a"]) {
      expect(isEntryKey(key(name))).toBe(false);
    }
  });

  it("ignores keys with a modifier and keys another handler already used", () => {
    expect(isEntryKey(key(" ", { shiftKey: true }))).toBe(false);
    expect(isEntryKey(key("ArrowDown", { altKey: true }))).toBe(false);
    expect(isEntryKey(key("PageDown", { ctrlKey: true }))).toBe(false);
    expect(isEntryKey({ ...key("ArrowDown"), defaultPrevented: true })).toBe(false);
  });

  it("enters on a downward wheel turn only", () => {
    expect(isEntryWheel({ ...none, deltaX: 0, deltaY: 100 })).toBe(true);
    expect(isEntryWheel({ ...none, deltaX: 0, deltaY: -100 })).toBe(false);
    expect(isEntryWheel({ ...none, deltaX: 120, deltaY: 30 })).toBe(false);
    // Zooming (Ctrl + wheel or a pinch) and sideways scrolling (Shift + wheel) do not count.
    expect(isEntryWheel({ ...none, ctrlKey: true, deltaX: 0, deltaY: 100 })).toBe(false);
    expect(isEntryWheel({ ...none, shiftKey: true, deltaX: 0, deltaY: 100 })).toBe(false);
  });

  it("enters on a swipe up of at least the swipe distance", () => {
    expect(isEntrySwipe(500, 500 - SWIPE_DISTANCE)).toBe(true);
    expect(isEntrySwipe(500, 480)).toBe(false);
    expect(isEntrySwipe(300, 500)).toBe(false);
  });

  it("recognises the message of the monitor", () => {
    expect(isEnterMessage({ type: ENTER_MESSAGE })).toBe(true);
    expect(isEnterMessage({ type: "portfolio-navigate" })).toBe(false);
    expect(isEnterMessage(ENTER_MESSAGE)).toBe(false);
    expect(isEnterMessage(null)).toBe(false);
  });
});
