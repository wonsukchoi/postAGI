/**
 * Run: npx tsx --test tests/home-status-counts.test.ts
 *
 * /mobbin pass on postagi.fyi (2026-12-09): the home page listed the four status levels without saying
 * how many occupations are at each. Each level now shows its count and links to its group on
 * /what-jobs-has-ai-replaced. The counts must come from the same data as that page (drafts left out).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const src = readFileSync("src/app/page.tsx", "utf8");

describe("home status levels", () => {
  it("takes the counts from groupByStatus, not from typed numbers", () => {
    assert.match(src, /const byStatus = groupByStatus\(list\);/);
    assert.match(src, /\{byStatus\[s\]\.length\}/);
  });

  it("links each level to an anchor that exists on the answer page", () => {
    assert.match(src, /href=\{`\/what-jobs-has-ai-replaced#\$\{s\}`\}/);
    const target = readFileSync("src/app/what-jobs-has-ai-replaced/page.tsx", "utf8");
    assert.match(target, /<section key=\{status\} id=\{status\}/);
  });
});
