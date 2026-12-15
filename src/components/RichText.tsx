import { CONTACT } from "@/content/contact";
import type { RichBlock } from "@/content/types";
import { renderInline } from "@/lib/inline";

/** Renders content blocks (paragraphs with optional bold label, lists, sub-headings). */
export function RichText({
  blocks,
  headingLevel = 3,
}: {
  blocks: RichBlock[];
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === "h") return <Heading key={index}>{block.text}</Heading>;
        if (block.kind === "ul")
          return (
            <ul key={index}>
              {block.items.map((item) => (
                <li key={item}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        return (
          <p key={index}>
            {block.label ? <strong>{block.label}</strong> : null}
            {block.label ? " " : null}
            {block.text ? renderInline(block.text) : null}
            {block.email ? <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> : null}
          </p>
        );
      })}
    </>
  );
}
