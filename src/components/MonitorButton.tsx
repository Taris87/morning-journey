"use client";

import { useShowcase } from "./ShowcaseProvider";

export function MonitorButton({
  full,
  short,
  ariaLabel,
}: {
  full: string;
  short: string;
  ariaLabel: string;
}) {
  const showcase = useShowcase();
  if (!showcase?.available) return null;
  return (
    <button
      className="ibtn"
      type="button"
      aria-label={ariaLabel}
      title={ariaLabel}
      onClick={showcase.returnToMonitor}
    >
      <span className="full">{full}</span>
      <span className="short">{short}</span>
    </button>
  );
}
