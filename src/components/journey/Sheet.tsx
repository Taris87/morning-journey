"use client";

import { useId, useRef, type ReactNode } from "react";
import { LiquidButton } from "./Liquid";

/** Button that opens its content in a native modal dialog; Esc and the backdrop close it. */
export function Sheet({
  label,
  ariaLabel,
  title,
  close,
  look = "liquid",
  children,
}: {
  label: ReactNode;
  ariaLabel?: string;
  title: string;
  close: string;
  look?: "liquid" | "quiet" | "text";
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const open = () => {
    dialog.current?.showModal();
    dialog.current?.querySelector(".j-sheet-body")?.scrollTo(0, 0);
  };
  return (
    <>
      {look === "text" ? (
        <button
          type="button"
          className="j-text"
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          onClick={open}
        >
          {label}
        </button>
      ) : (
        <LiquidButton
          quiet={look === "quiet"}
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          onClick={open}
        >
          {label}
        </LiquidButton>
      )}
      <dialog
        ref={dialog}
        className="j-sheet"
        aria-labelledby={id}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="j-sheet-head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="j-close" onClick={() => dialog.current?.close()}>
            {close}
          </button>
        </div>
        <div className="j-sheet-body">{children}</div>
      </dialog>
    </>
  );
}
