import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

const DROPS = [0, 1, 2, 3, 4];

/** The colour of a liquid button: the body and five drops that reach for the pointer (liquid.ts). */
function Ink() {
  return (
    <span className="j-ink" aria-hidden="true">
      <i />
      {DROPS.map((drop) => (
        <i key={drop} data-drop={drop} />
      ))}
    </span>
  );
}

const name = (quiet: boolean | undefined, className: string | undefined) =>
  ["j-liquid", quiet && "j-quiet", className].filter(Boolean).join(" ");

export function LiquidLink({
  quiet,
  external,
  children,
  className,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  quiet?: boolean;
  /** Opens in a new tab; the text tells screen readers so. */
  external?: string;
  children: ReactNode;
}) {
  const tab = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a {...rest} {...tab} className={name(quiet, className)}>
      <Ink />
      <span className="j-label">
        {children}
        {external ? <span className="sr-only"> {external}</span> : null}
      </span>
    </a>
  );
}

export function LiquidButton({
  quiet,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { quiet?: boolean; children: ReactNode }) {
  return (
    <button type="button" {...rest} className={name(quiet, className)}>
      <Ink />
      <span className="j-label">{children}</span>
    </button>
  );
}
