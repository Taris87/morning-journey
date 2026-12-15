"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { revealReached } from "@/motion/reveal";
import { withViewTransition } from "@/motion/view-transition";
import type { FilterId, ProjectCategory } from "@/content/types";
import { FILTERS, matchesFilter } from "@/lib/filter";
import { fill } from "@/lib/inline";

interface FilterState {
  filter: FilterId;
  setFilter: (filter: FilterId) => void;
}

const FilterContext = createContext<FilterState>({ filter: "all", setFilter: () => {} });

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<FilterId>("all");
  return <FilterContext.Provider value={{ filter, setFilter }}>{children}</FilterContext.Provider>;
}

/** The active project filter ("all" before hydration and without JavaScript). */
export function useProjectFilter(): FilterId {
  return useContext(FilterContext).filter;
}

/** Segmented control. Invisible until hydration; visitors without JavaScript see all projects. */
export function ProjectFilter({
  label,
  names,
  shown,
  counts,
}: {
  label: string;
  names: Record<FilterId, string>;
  shown: string;
  counts: Record<FilterId, number>;
}) {
  const { filter, setFilter } = useContext(FilterContext);
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reveal the control after hydration
  useEffect(() => setReady(true), []);

  return (
    <>
      {/* Without JavaScript the filter cannot work, so it is not shown at all. */}
      <noscript>
        <style>{".tabs { display: none; }"}</style>
      </noscript>
      {/* Rendered from the start (invisible until hydration) so its height is reserved and
          an anchored page load does not shift the content below it. */}
      <div className="tabs" role="group" aria-label={label} data-ready={ready ? "" : undefined}>
        {FILTERS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            data-filter={id}
            onClick={() =>
              withViewTransition("filter", () => {
                flushSync(() => setFilter(id));
                // Entries that move into view are shown at once; the transition moves them.
                revealReached("[data-cat]");
              })
            }
          >
            {names[id]}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {ready && filter !== "all" ? fill(shown, { n: counts[filter] }) : ""}
      </p>
    </>
  );
}

/**
 * Wraps a project entry and hides it when it does not match the active filter. Entries of the
 * gallery pass the categories of the entries before them and receive `--k`, their place among
 * the entries currently shown (the gallery positions its cards with it).
 */
export function Filterable({
  as: Tag = "article",
  category,
  className,
  id,
  before,
  children,
}: {
  as?: "article" | "div";
  category: ProjectCategory;
  className: string;
  id?: string;
  before?: readonly ProjectCategory[];
  children: ReactNode;
}) {
  const { filter } = useContext(FilterContext);
  const style: Record<string, string | number> = {};
  // Name for the shared-layout transition of the filter (used only while it runs).
  if (id) style["--vtn"] = `vt-${id}`;
  if (before) style["--k"] = before.filter((item) => matchesFilter(filter, item)).length;
  return (
    <Tag
      id={id}
      className={className}
      data-cat={category}
      data-rv=""
      style={Object.keys(style).length ? (style as CSSProperties) : undefined}
      hidden={!matchesFilter(filter, category)}
    >
      {children}
    </Tag>
  );
}
