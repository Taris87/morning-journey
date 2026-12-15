import { Fragment, type ReactNode } from "react";

const COMPOUND = /([\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+)/u;
const COMPOUND_MAX = 16;

/** Ties the last word to the one before it and a separating dot to the word it follows. */
function tie(text: string): string {
  return text
    .replace(/ · /g, "\u00a0· ")
    .replace(/\bAI (?=Engineer)/g, "AI\u00a0")
    .replace(/^(.{24,}\S) (\S{1,12})$/su, "$1\u00a0$2");
}

/** Keeps short compounds such as "E-Mail" or "Web-App" on one line. */
function keepCompounds(text: string): ReactNode {
  const parts = text.split(COMPOUND);
  if (parts.length === 1) return text;
  return parts.map((part, index) =>
    index % 2 === 1 && part.length <= COMPOUND_MAX ? (
      <span className="nb" key={index}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Text with tidy line breaks: no single word alone on the last line, no line that starts with a
 * separating dot, and no short compound torn apart at its hyphen. The words stay unchanged.
 */
export function flow(text: string): ReactNode {
  return keepCompounds(tie(text));
}

/**
 * Renders inline markup of a content string: **bold** spans become <strong>, and
 * [[PLATZHALTER: …]] markers are highlighted, and line breaks become <br>.
 */
export function renderInline(text: string): ReactNode {
  return tie(text)
    .split(/(\[\[[^\]]+\]\])/)
    .map((chunk, chunkIndex) => {
      if (chunk.startsWith("[[")) {
        return (
          <span className="ph" key={chunkIndex}>
            {chunk}
          </span>
        );
      }
      return chunk.split("**").map((part, index) =>
        index % 2 === 1 ? (
          <strong key={`${chunkIndex}-${index}`}>{part}</strong>
        ) : (
          <Fragment key={`${chunkIndex}-${index}`}>
            {part.split("\n").map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {keepCompounds(line)}
              </Fragment>
            ))}
          </Fragment>
        ),
      );
    });
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
