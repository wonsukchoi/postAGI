import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";

import sitemap from "../src/app/sitemap";

describe("/jobs-ai-cant-replace is reachable", () => {
  it("is in the sitemap", () => {
    assert.ok(sitemap().some((e) => e.url === "https://postagi.fyi/jobs-ai-cant-replace"));
  });

  it("is linked from the home page, the occupations hub and the replaced page", () => {
    for (const f of ["src/app/page.tsx", "src/app/occupations/page.tsx", "src/app/what-jobs-has-ai-replaced/page.tsx"]) {
      assert.match(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), /href="\/jobs-ai-cant-replace"/, f);
    }
  });
});
