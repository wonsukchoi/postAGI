import type { Occupation } from "./schema";

/**
 * The fields the /occupations list needs, nothing more. The list is a client
 * component, so whatever it receives is serialized into the page's RSC payload.
 * Passing whole occupations sent every evidence essay, task table, tool and
 * source to the browser just to show counts: 360 KB of JSON for 36 occupations,
 * against 14 KB for these rows (measured 2026-11-28).
 */
export type OccupationRow = Pick<
  Occupation,
  "slug" | "title" | "summary" | "sector" | "status" | "updatedAt" | "tasksAutomatedPct" | "draft"
> & {
  aiToolCount: number;
  sourceCount: number;
};

export function toOccupationRow(o: Occupation): OccupationRow {
  return {
    slug: o.slug,
    title: o.title,
    summary: o.summary,
    sector: o.sector,
    status: o.status,
    updatedAt: o.updatedAt,
    tasksAutomatedPct: o.tasksAutomatedPct,
    draft: o.draft,
    aiToolCount: o.aiTools.length,
    sourceCount: o.sources.length,
  };
}
