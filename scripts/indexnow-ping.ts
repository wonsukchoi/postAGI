/**
 * Tells IndexNow (Bing, Naver, Yandex) about new or changed pages. Run it AFTER
 * `npm run deploy`, once https://postagi.fyi/<key>.txt is live.
 *
 *   npm run indexnow -- --all                 every URL in out/sitemap.xml (after a build)
 *   npm run indexnow -- <url> [<url> ...]     only these URLs
 *   add --dry-run to print the payload without sending it
 */
import fs from "node:fs";
import path from "node:path";

import { buildIndexNowPayload, parseSitemapUrls, submitToIndexNow } from "../src/lib/indexnow";

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const all = args.includes("--all");
  let urls = args.filter((a) => !a.startsWith("--"));

  if (all) {
    const file = path.join(process.cwd(), "out", "sitemap.xml");
    if (!fs.existsSync(file)) {
      console.error("out/sitemap.xml not found. Run `npm run build` first.");
      process.exit(1);
    }
    urls = urls.concat(parseSitemapUrls(fs.readFileSync(file, "utf8")));
  }
  if (urls.length === 0) {
    console.error("Give --all or one or more URLs.");
    process.exit(1);
  }

  if (dryRun) {
    console.log(JSON.stringify(buildIndexNowPayload(urls), null, 2));
    return;
  }
  const status = await submitToIndexNow(urls);
  if (status === 200 || status === 202) {
    console.log(`IndexNow accepted (HTTP ${status}).`);
  } else {
    console.error("IndexNow ping failed. The key file must be live first.");
    process.exit(1);
  }
}

main();
