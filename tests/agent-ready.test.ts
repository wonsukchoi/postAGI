/**
 * Run: npm test
 *
 * Agent readiness (2026-12-12): "/" answers "Accept: text/markdown" with the generated /llms.txt,
 * and that file says when to use the site. No network and no Cloudflare runtime: ASSETS is a fake.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";

import { GET } from "../src/app/llms.txt/route";
import { getOccupations } from "../src/lib/occupations";
import worker, { wantsMarkdown } from "../worker/index";

const env = {
  ASSETS: {
    async fetch(request: Request) {
      const md = new URL(request.url).pathname === "/llms.txt";
      return new Response(request.method === "HEAD" ? null : md ? "# postAGI" : "<!doctype html>", {
        headers: { "Content-Type": md ? "text/plain; charset=utf-8" : "text/html", "X-Frame-Options": "DENY" },
      });
    },
  },
};

const get = (accept?: string, method = "GET") =>
  worker.fetch(new Request("https://postagi.fyi/", { method, headers: accept ? { Accept: accept } : {} }), env);

describe("markdown negotiation", () => {
  it("picks Markdown only when named and not ranked below HTML", () => {
    assert.equal(wantsMarkdown("text/markdown"), true);
    assert.equal(wantsMarkdown("text/markdown, text/html;q=0.9"), true);
    assert.equal(wantsMarkdown("text/html, text/markdown;q=0.5"), false);
    assert.equal(wantsMarkdown("text/markdown;q=0"), false);
    assert.equal(wantsMarkdown("text/html,application/xhtml+xml,*/*;q=0.8"), false);
    assert.equal(wantsMarkdown("*/*"), false);
    assert.equal(wantsMarkdown(null), false);
  });

  it("serves a Markdown body with its type and Vary, keeping asset headers", async () => {
    const res = await get("text/markdown");
    assert.equal(res.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.equal(res.headers.get("Vary"), "Accept");
    assert.equal(res.headers.get("X-Frame-Options"), "DENY");
    assert.equal(await res.text(), "# postAGI");
  });

  it("keeps HTML for browsers, also with Vary", async () => {
    for (const accept of ["text/html", undefined]) {
      const res = await get(accept);
      assert.equal(res.headers.get("Content-Type"), "text/html");
      assert.equal(res.headers.get("Vary"), "Accept");
      assert.equal(await res.text(), "<!doctype html>");
    }
  });

  it("answers HEAD with the Markdown headers", async () => {
    const res = await get("text/markdown", "HEAD");
    assert.equal(res.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  });

  it("runs the Worker first on the home page only", () => {
    const config = fs.readFileSync("wrangler.jsonc", "utf8");
    assert.match(config, /"run_worker_first": \["\/"\]/);
    assert.match(config, /"binding": "ASSETS"/);
    assert.match(config, /"main": "\.\/worker\/index\.ts"/);
  });
});

describe("/llms.txt", () => {
  it("has a when-to-use section and links every live occupation, and no draft", async () => {
    const text = await GET().text();
    assert.match(text, /^# postAGI\n/);
    assert.match(text, /^## When to use this$/m);
    for (const o of getOccupations()) {
      assert.equal(text.includes(`](https://postagi.fyi/occupations/${o.slug})`), !o.draft, o.slug);
    }
  });
});
