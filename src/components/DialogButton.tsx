"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { flow } from "@/lib/inline";

/**
 * Button that opens a native modal <dialog>. Esc, the close button and a click on the backdrop
 * close it; the browser returns focus to the button. With `lazy` the content is rendered on the
 * first opening only (for dialogs that repeat text shown elsewhere in another layout).
 */
export function DialogButton({
  label,
  ariaLabel,
  className,
  file,
  kicker,
  title,
  closeLabel,
  lazy = false,
  children,
}: {
  label: string;
  /** Accessible name when the visible label alone is ambiguous; it starts with the label. */
  ariaLabel?: string;
  className?: string;
  file: string;
  kicker: string;
  title: string;
  closeLabel: string;
  lazy?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [opened, setOpened] = useState(!lazy);

  return (
    <>
      <button
        className={className}
        type="button"
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        onClick={() => {
          const dialog = ref.current;
          if (!dialog || dialog.open) return;
          if (!opened) flushSync(() => setOpened(true));
          dialog.showModal();
          dialog.querySelector(".dlg-body")?.scrollTo(0, 0);
        }}
      >
        {label}
      </button>
      <dialog
        ref={ref}
        className="dlg"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="dlg-bar">
          <span>{file}</span>
          <button
            className="dlg-close"
            type="button"
            aria-label={closeLabel}
            title={closeLabel}
            onClick={() => ref.current?.close()}
          >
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
        <div className="dlg-body">
          <p className="kicker">{kicker}</p>
          <h2 id={titleId}>{flow(title)}</h2>
          {opened ? children : null}
        </div>
      </dialog>
    </>
  );
}
