/**
 * Run: npm test
 *
 * The /occupations list is a client component, so its props are serialized into the page.
 * It must get only the row fields, with the tool and source counts it shows, never the
 * evidence prose, tasks, tools or sources themselves.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toOccupationRow } from "../src/lib/occupation-row";
import { getOccupations } from "../src/lib/occupations";

const occupations = getOccupations();

describe("toOccupationRow", () => {
  it("keeps the list fields and the counts the list shows", () => {
    for (const o of occupations) {
      const row = toOccupationRow(o);
      assert.equal(row.slug, o.slug);
      assert.equal(row.title, o.title);
      assert.equal(row.summary, o.summary);
      assert.equal(row.status, o.status);
      assert.equal(row.sector, o.sector);
      assert.equal(row.updatedAt, o.updatedAt);
      assert.equal(row.tasksAutomatedPct, o.tasksAutomatedPct);
      assert.equal(row.draft, o.draft);
      assert.equal(row.aiToolCount, o.aiTools.length);
      assert.equal(row.sourceCount, o.sources.length);
    }
  });

  it("carries exactly the row fields, nothing else", () => {
    const row = toOccupationRow(occupations[0]);
    assert.deepEqual(Object.keys(row).sort(), [
      "aiToolCount",
      "draft",
      "sector",
      "slug",
      "sourceCount",
      "status",
      "summary",
      "tasksAutomatedPct",
      "title",
      "updatedAt",
    ]);
  });
});
