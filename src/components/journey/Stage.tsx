import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { TIMES, type StationId } from "@/content/journey";

/** Width of a picture that always covers the window in its own 16:9. */
export const PLATE_SIZES = "max(100vw, 178vh)";

/**
 * One station: a tall track with a pinned stage. `length` is its height and `over` the part in
 * which it fades in over the station before, both in viewport heights.
 */
export function Track({
  id,
  until,
  stops,
  length,
  over = 0.6,
  rest,
  dial = "big",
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
  over?: number;
  /** Share of the track at which a link to it arrives. */
  rest?: number;
  dial?: "big" | "small";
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
      data-over={over || undefined}
      data-clock={times.join(",")}
      data-dial={dial}
      data-tone={tone}
      data-rest={rest}
      style={{ "--length": length, "--over": over } as CSSProperties}
      {...data}
    >
      <div className="j-stage">{children}</div>
    </section>
  );
}

/**
 * The way between two stations: a film that moves with the scrolling. It starts on the last picture
 * of one station and ends on the first picture of the next, so it needs no words of its own.
 */
export function Passage({
  film,
  image,
  stops,
  length,
  range,
  tone = "night",
}: {
  /** Name of the film in public/journey. */
  film: "press" | "platform" | "boarding" | "city" | "table";
  /** First picture of the film. */
  image: StaticImageData;
  stops: [from: number, to: number];
  length: number;
  range: [from: number, to: number];
  tone?: "night" | "day";
}) {
  return (
    <div
      className={`j-track j-passage j-to-${film}`}
      aria-hidden="true"
      data-track=""
      data-over="0.3"
      data-clock={stops.join(",")}
      data-dial="big"
      data-tone={tone}
      style={{ "--length": length, "--over": 0.3 } as CSSProperties}
    >
      <div className="j-stage">
        <div className="j-zoom">
          <Plate image={image}>
            <FilmCanvas film={film} range={range} />
          </Plate>
        </div>
      </div>
    </div>
  );
}

/** Canvas on which the engine plays a film; `range` is the part of the track it runs in. */
export function FilmCanvas({ film, range }: { film: string; range: [from: number, to: number] }) {
  return (
    <canvas
      width={1600}
      height={900}
      data-film={`/journey/${film}.bin`}
      data-phone={`/journey/${film}-phone.bin`}
      data-range={range.join(",")}
      aria-hidden="true"
    />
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
