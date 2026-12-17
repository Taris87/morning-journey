"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import portrait from "@/assets/portrait.jpg";

/** The large photo is at most this wide (components.css, .photo-card). */
const LARGE_SIZES = "min(78vw, 64vh, 420px)";

/** Transform that puts `large` exactly over `small`. */
function over(small: DOMRect, large: DOMRect): string {
  const x = small.left + small.width / 2 - (large.left + large.width / 2);
  const y = small.top + small.height / 2 - (large.top + large.height / 2);
  return `translate(${x}px, ${y}px) scale(${small.width / large.width})`;
}

/**
 * The portrait of the hero. A click lets the photo fly from its place to the middle of the screen,
 * a little larger; a click anywhere, Esc or the close button sends it back. It is a native modal
 * dialog, so focus stays inside and returns to the portrait. With reduced motion it only appears.
 */
export function Portrait({
  t,
  size = 76,
}: {
  t: { alt: string; open: string; close: string };
  /** Largest width of the small photo in CSS pixels, so that the browser loads a file that fits. */
  size?: number;
}) {
  const thumb = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  // The large file is loaded when someone is about to open it.
  const [wanted, setWanted] = useState(false);

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const open = () => {
    const [from, box, photo] = [thumb.current, dialog.current, card.current];
    if (!from || !box || !photo || box.open) return;
    flushSync(() => setWanted(true));
    // The small photo fills the frame until the large one has arrived.
    const small = from.querySelector("img")?.currentSrc;
    if (small) photo.style.backgroundImage = `url("${small}")`;
    box.showModal();
    if (still()) return;
    from.dataset.flying = "";
    photo.animate(
      [
        { transform: over(from.getBoundingClientRect(), photo.getBoundingClientRect()) },
        { transform: "none" },
      ],
      { duration: 620, easing: "cubic-bezier(0.3, 1.18, 0.42, 1)" },
    );
  };

  const close = () => {
    const [from, box, photo] = [thumb.current, dialog.current, card.current];
    if (!from || !box?.open || !photo || "closing" in box.dataset) return;
    if (still()) return box.close();
    box.dataset.closing = "";
    const back = photo.animate(
      [
        { transform: getComputedStyle(photo).transform },
        { transform: over(from.getBoundingClientRect(), photo.getBoundingClientRect()) },
      ],
      { duration: 400, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
    );
    back.onfinish = () => box.close();
  };

  return (
    <>
      <button
        ref={thumb}
        className="portrait"
        type="button"
        aria-haspopup="dialog"
        aria-label={t.open}
        onPointerEnter={() => setWanted(true)}
        onFocus={() => setWanted(true)}
        onClick={open}
      >
        <Image
          src={portrait}
          alt={t.alt}
          width={size}
          height={size}
          sizes={`${size}px`}
          quality={92}
          loading="eager"
          fetchPriority="high"
        />
      </button>
      <dialog
        ref={dialog}
        className="photo"
        aria-label={t.alt}
        onClick={close}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          delete dialog.current?.dataset.closing;
          delete thumb.current?.dataset.flying;
          card.current?.getAnimations().forEach((animation) => animation.cancel());
        }}
      >
        <div className="photo-card" ref={card}>
          {wanted ? (
            <Image src={portrait} alt={t.alt} fill sizes={LARGE_SIZES} quality={92} />
          ) : null}
          <button className="photo-close" type="button" aria-label={t.close} title={t.close}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </dialog>
    </>
  );
}
