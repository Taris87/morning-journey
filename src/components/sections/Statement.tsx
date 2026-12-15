import type { CSSProperties } from "react";
import type { Dictionary } from "@/content/types";
import { statementWords } from "@/lib/statement";

/**
 * A short statement between hero and projects. While the visitor scrolls through its pinned
 * track the words light up one after another; without scroll scenes all words are lit.
 */
export function Statement({ t }: { t: Dictionary["statement"] }) {
  const words = statementWords(t.text);
  const last = Math.max(1, words.length - 1);
  return (
    <section className="statement" aria-label={t.aria} data-sc="pin">
      {/* Without JavaScript nothing is pinned: the statement is a plain block. */}
      <noscript>
        <style>
          {
            ".statement{height:auto}.statement-stage{position:relative;top:auto;height:auto;padding:5rem 0}"
          }
        </style>
      </noscript>
      <div className="statement-stage">
        <div className="wrap">
          <p className="statement-kicker mono" aria-hidden="true">
            {t.kicker}
          </p>
          <p className="statement-text">
            {words.map((word, index) => (
              <span
                key={index}
                className={word.accent ? "sw accent" : "sw"}
                style={{ "--w": (index / last).toFixed(3) } as CSSProperties}
              >
                {word.text}
                {index < words.length - 1 ? " " : null}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
