/**
 * Run: npm test
 *
 * IndexNow payload: key file matches the key, only own-host URLs, no duplicates, and the
 * submit function never throws.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  buildIndexNowPayload,
  parseSitemapUrls,
  submitToIndexNow,
} from "../src/lib/indexnow";

describe("IndexNow", () => {
  it("has a root key file whose content equals the key", () => {
    const file = path.join(__dirname, "..", "public", `${INDEXNOW_KEY}.txt`);
    assert.equal(fs.readFileSync(file, "utf8"), INDEXNOW_KEY);
    assert.match(INDEXNOW_KEY, /^[0-9a-f]{32}$/);
  });

  it("builds a payload with only own-host, unique URLs", () => {
    const p = buildIndexNowPayload([
      "https://postagi.fyi/",
      "https://postagi.fyi/",
      "https://evil.example/x",
      "not a url",
      "https://postagi.fyi/methodology",
    ]);
    assert.equal(p.host, "postagi.fyi");
    assert.equal(p.keyLocation, `https://postagi.fyi/${INDEXNOW_KEY}.txt`);
    assert.deepEqual(p.urlList, ["https://postagi.fyi/", "https://postagi.fyi/methodology"]);
  });

  it("parses sitemap locs", () => {
    assert.deepEqual(
      parseSitemapUrls("<urlset><url><loc>https://postagi.fyi/a</loc></url><url><loc>https://postagi.fyi/b</loc></url></urlset>"),
      ["https://postagi.fyi/a", "https://postagi.fyi/b"],
    );
  });

  it("POSTs the payload with a mocked fetch and returns the status", async () => {
    let seen: { url: string; body: string } | undefined;
    const fake = (async (url: string, init: RequestInit) => {
      seen = { url, body: String(init.body) };
      return new Response(null, { status: 202 });
    }) as unknown as typeof fetch;
    assert.equal(await submitToIndexNow(["https://postagi.fyi/"], fake), 202);
    assert.equal(seen?.url, INDEXNOW_ENDPOINT);
    assert.equal(JSON.parse(seen!.body).key, INDEXNOW_KEY);
  });

  it("sends nothing for no valid URLs and never throws on network errors", async () => {
    const boom = (async () => {
      throw new Error("down");
    }) as unknown as typeof fetch;
    assert.equal(await submitToIndexNow([], boom), null);
    assert.equal(await submitToIndexNow(["https://postagi.fyi/"], boom), null);
  });
});
