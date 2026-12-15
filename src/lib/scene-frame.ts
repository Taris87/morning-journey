import { SCENE } from "./monitor";

/**
 * Box of the monitor with its bezel inside the 1672 × 941 photo (photo pixels). The projected
 * glass spans about x 488–1386 and y 41–587 (see MONITOR/monitorMatrix); the bezel adds a few
 * pixels on every side. This box must always stay in view, so the header inside the monitor
 * and every hit area remain visible and clickable.
 */
export const MONITOR_SAFE_BOX = { left: 450, top: 18, right: 1425, bottom: 625 } as const;

/** Minimum distance in screen pixels between the safe box and the edge of the room. */
const SAFE_MARGIN = 12;

export interface SceneFrame {
  /** Scale of the photo (screen pixels per photo pixel). */
  scale: number;
  width: number;
  height: number;
  /** Position of the photo inside the room; negative values crop it. */
  left: number;
  top: number;
}

const clamp = (value: number, min: number, max: number) =>
  min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));

/**
 * Places the photo so that it fills the room without bands ("cover"). The crop is centred and
 * then shifted so the monitor box stays in view; only when even that is impossible (extremely
 * wide windows) the photo is scaled down towards "contain" and the blurred backdrop shows at the
 * sides. Monitor projection and hit areas follow the same scale and origin.
 */
export function coverScene(roomWidth: number, roomHeight: number): SceneFrame {
  if (roomWidth <= 0 || roomHeight <= 0) {
    return { scale: 1, width: SCENE.width, height: SCENE.height, left: 0, top: 0 };
  }
  const box = MONITOR_SAFE_BOX;
  const contain = Math.min(roomWidth / SCENE.width, roomHeight / SCENE.height);
  const cover = Math.max(roomWidth / SCENE.width, roomHeight / SCENE.height);
  const fitsBox = Math.min(
    (roomWidth - 2 * SAFE_MARGIN) / (box.right - box.left),
    (roomHeight - 2 * SAFE_MARGIN) / (box.bottom - box.top),
  );
  const scale = Math.max(contain, Math.min(cover, fitsBox));
  const width = SCENE.width * scale;
  const height = SCENE.height * scale;

  // Centred first, then the monitor box is kept inside the room ...
  let left = clamp(
    (roomWidth - width) / 2,
    SAFE_MARGIN - box.left * scale,
    roomWidth - SAFE_MARGIN - box.right * scale,
  );
  let top = clamp(
    (roomHeight - height) / 2,
    SAFE_MARGIN - box.top * scale,
    roomHeight - SAFE_MARGIN - box.bottom * scale,
  );
  // ... and where the photo is larger than the room, no strip of the room stays uncovered.
  if (width >= roomWidth) left = clamp(left, roomWidth - width, 0);
  if (height >= roomHeight) top = clamp(top, roomHeight - height, 0);
  return { scale, width, height, left, top };
}
