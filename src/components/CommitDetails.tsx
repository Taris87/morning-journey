"use client";

import { useId, useState, type ReactNode } from "react";

/** Disclosure for a career entry: the button toggles an inline panel below the card. */
export function CommitDetails({
  openLabel,
  closeLabel,
  title,
  children,
}: {
  openLabel: string;
  closeLabel: string;
  title: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <>
      <button
        className="more"
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${open ? closeLabel : openLabel}: ${title}`}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? closeLabel : openLabel}
      </button>
      <div className="commit-details" id={panelId} hidden={!open} data-disclosure-panel="">
        {children}
      </div>
    </>
  );
}
