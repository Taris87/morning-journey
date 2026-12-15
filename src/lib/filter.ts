import type { FilterId, ProjectCategory } from "@/content/types";

export const FILTERS: FilterId[] = ["all", "praxis", "fullstack", "ki", "web", "lern", "exp"];

export function matchesFilter(filter: FilterId, category: ProjectCategory): boolean {
  return filter === "all" || filter === category;
}

export function countByFilter(categories: ProjectCategory[]): Record<FilterId, number> {
  return Object.fromEntries(
    FILTERS.map((id) => [id, categories.filter((category) => matchesFilter(id, category)).length]),
  ) as Record<FilterId, number>;
}
