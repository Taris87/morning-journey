import { flow } from "@/lib/inline";

/**
 * Threshold at the start of a world (2 to 5): "Welt 2 von 5 · Anwenden" as a visual kicker, the
 * name and one line of introduction. While the scenes run, the gate is a pinned track: its text
 * stays in place while the portal ride (motion/portals.ts, worlds.css) carries the visitor from
 * the previous world into this one, with a soft shade behind it, because the next world shows
 * brightly in the opening window. Reduced motion, print and no JavaScript keep a short block.
 */
export function WorldGate({
  number,
  kicker,
  name,
  intro,
}: {
  number: number;
  kicker: string;
  name: string;
  intro: string;
}) {
  return (
    <div className="world-gate" data-world-gate={number} data-sc="pin">
      {/* Without JavaScript nothing is pinned: the gate is a plain block. */}
      <noscript>
        <style>
          {
            ".world-gate{height:auto;padding-top:clamp(6rem,18vw,13rem)}.world-gate-stage{position:static;height:auto;display:block;padding:0}"
          }
        </style>
      </noscript>
      <div className="world-gate-stage">
        <div className="wrap">
          {/* The copy carries a soft shade, so it stays readable over the opening window. */}
          <div className="world-gate-copy">
            <p className="world-gate-kicker" aria-hidden="true">
              {kicker}
            </p>
            <p className="world-gate-name">{name}</p>
            <p className="world-gate-intro">{flow(intro)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
