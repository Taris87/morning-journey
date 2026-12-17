import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { TIMES, type StationId } from "@/content/journey";

/** Width of a picture that always covers the window in its own 16:9. */
export const PLATE_SIZES = "max(100vw, 178vh)";

/** One station: a tall track with a pinned stage. `length` is its height in viewport heights. */
export function Track({
  id,
  until,
  stops,
  length,
  rest,
  tone = "night",
  className,
  label,
  children,
  ...data
}: {
  id: StationId;
  /** Station at whose time the clock arrives at the end of this track. */
  until?: StationId;
  /** Clock times for a track with several scenes. */
  stops?: number[];
  length: number;
  /** Share of the track at which a link to it arrives. */
  rest?: number;
  tone?: "night" | "day";
  className?: string;
  label?: string;
  children: ReactNode;
  "data-hall"?: string;
}) {
  const times = stops ?? [TIMES[id], until ? TIMES[until] - 1 : TIMES[id]];
  return (
    <section
      id={id}
      className={className ? `j-track ${className}` : "j-track"}
      aria-label={label}
      data-track=""
      data-clock={times.join(",")}
      data-tone={tone}
      data-rest={rest}
      style={{ "--length": length } as CSSProperties}
      {...data}
    >
      <div className="j-stage">{children}</div>
    </section>
  );
}

/**
 * The way between two stations: the film goes on with the scrolling. It starts on the last picture
 * of one station and ends on the first picture of the next, so it needs no words of its own.
 */
export function Passage({
  scene,
  stops,
  length,
  tone = "night",
}: {
  /** Name of the scene in src/journey/picture/scenes.ts. */
  scene: string;
  stops: [from: number, to: number];
  length: number;
  /** A number is the share of the way at which the night turns into day. */
  tone?: "night" | "day" | number;
}) {
  return (
    <div
      className="j-track j-passage"
      aria-hidden="true"
      data-track=""
      data-scene={scene}
      data-clock={stops.join(",")}
      data-tone={typeof tone === "number" ? "day" : tone}
      data-dawn={typeof tone === "number" ? tone : undefined}
      style={{ "--length": length } as CSSProperties}
    >
      <div className="j-stage" />
    </div>
  );
}

/** A picture in 16:9 that covers the stage; children are placed in shares of the picture. */
export function Plate({
  image,
  alt = "",
  eager = false,
  className,
  children,
}: {
  image: StaticImageData;
  alt?: string;
  eager?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={className ? `j-plate ${className}` : "j-plate"}>
      <Image
        src={image}
        alt={alt}
        fill
        sizes={PLATE_SIZES}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
      />
      {children}
    </div>
  );
}
