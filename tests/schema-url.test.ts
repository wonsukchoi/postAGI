/**
 * Run: npm test
 *
 * Source, tool and task links become <a href> on the page, so the schema must reject
 * non-http(s) schemes such as javascript: that a contributed data file could carry.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AiToolSchema, SourceSchema, TaskSchema } from "../src/lib/schema";

describe("link schemes in occupation data", () => {
  it("accepts https links", () => {
    assert.ok(SourceSchema.safeParse({ title: "t", url: "https://example.com/a" }).success);
  });

  it("rejects javascript: and data: links", () => {
    for (const url of ["javascript:alert(1)", "data:text/html,x"]) {
      assert.equal(SourceSchema.safeParse({ title: "t", url }).success, false);
      assert.equal(AiToolSchema.safeParse({ name: "n", description: "d", url }).success, false);
      assert.equal(
        TaskSchema.safeParse({ task: "t", status: "replaced", sourceUrl: url }).success,
        false,
      );
    }
  });
});
