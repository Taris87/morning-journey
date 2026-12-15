import Image, { type StaticImageData } from "next/image";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { ShotCrop } from "@/content/projects";
import { flow } from "@/lib/inline";

export type Variant = "site" | "monitor";

/** Link that opens in a new tab, with the arrow icon and a screen-reader hint. */
export function ExternalLink({
  href,
  newTab,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  newTab: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      className={className ? `${className} ext` : "ext"}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
    >
      {children}
      {ariaLabel ? null : <span className="sr-only"> {newTab}</span>}
    </a>
  );
}

/**
 * Heading words, each in its own mask, so the reveal can lift them in one after another
 * (scroll.css). The text itself stays plain and is read as one heading.
 */
export function MaskedWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, index) => (
        <Fragment key={index}>
          <span className="wd">
            <span style={{ "--wi": index } as CSSProperties}>{word}</span>
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

export function SectionHead({
  number,
  path,
  title,
  titleId,
  intro,
  children,
}: {
  number: string;
  path: string;
  title: string;
  titleId: string;
  intro: string;
  children?: ReactNode;
}) {
  return (
    <div className="shead" data-rv="">
      <div>
        <span className="path" aria-hidden="true">
          {number} <b>/ {path}</b>
        </span>
        <h2 className="h2" id={titleId} tabIndex={-1}>
          <MaskedWords text={title} />
        </h2>
      </div>
      <div>
        <p>{flow(intro)}</p>
        {children}
      </div>
    </div>
  );
}

/**
 * Scales a `sizes` description by the crop zoom, so the browser picks a source that is at least
 * as wide as the zoomed rendering (no visible upscaling of the screenshots).
 */
export function zoomedSizes(entries: [media: string | null, width: string][], zoom = 1): string {
  return entries
    .map(([media, width]) => {
      const match = /^(\d+(?:\.\d+)?)(px|vw)$/.exec(width);
      const scaled = match ? `${Math.ceil(Number(match[1]) * zoom)}${match[2]}` : width;
      return media ? `${media} ${scaled}` : scaled;
    })
    .join(", ");
}

/** Cropped screenshot (object-position and optional zoom around an origin). */
export function Shot({
  image,
  crop,
  alt,
  sizes,
  className,
  credit,
  eager = false,
}: {
  image: StaticImageData;
  crop?: ShotCrop;
  alt: string;
  sizes: [media: string | null, width: string][];
  className?: string;
  /** Source line in the lower right corner. */
  credit?: string;
  eager?: boolean;
}) {
  // A picture wider than the 16:10 of the frame is drawn wider than the frame.
  const cover = Math.max(1, image.width / image.height / 1.6);
  const style = {
    "--pos": crop?.position,
    "--zoom": crop?.zoom,
    "--origin": crop?.origin,
  } as CSSProperties;
  return (
    <div className={className ? `shot ${className}` : "shot"} style={style}>
      <Image
        src={image}
        alt={alt}
        fill
        sizes={zoomedSizes(sizes, (crop?.zoom ?? 1) * cover)}
        loading={eager ? "eager" : "lazy"}
        data-zoom={crop?.zoom ?? 1}
      />
      {credit ? <small>{credit}</small> : null}
    </div>
  );
}
