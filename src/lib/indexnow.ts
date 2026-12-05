/**
 * IndexNow: tells Bing, Naver, Yandex and others which URLs are new or changed.
 *
 * The key is public by design. The same value is the name and the content of
 * `public/<key>.txt`, which the site serves from its root. IndexNow scopes a key
 * to the directory its file lives in, so the file must stay at the root.
 */
import { SITE_URL } from "./site";

export const INDEXNOW_KEY = "ff0019af50467453a164dabfbb08a459";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
/** IndexNow accepts at most 10,000 URLs per request. */
export const INDEXNOW_MAX_URLS = 10000;

export function indexNowKeyLocation(baseUrl: string = SITE_URL, key: string = INDEXNOW_KEY): string {
  return `${baseUrl}/${key}.txt`;
}

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

/** Keeps only absolute URLs on the site's own host, removes duplicates, caps the count. */
export function buildIndexNowPayload(urls: string[], baseUrl: string = SITE_URL): IndexNowPayload {
  const host = new URL(baseUrl).host;
  const seen = new Set<string>();
  for (const raw of urls) {
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      continue;
    }
    if (u.host !== host) continue;
    seen.add(u.toString());
  }
  return {
    host,
    key: INDEXNOW_KEY,
    keyLocation: indexNowKeyLocation(baseUrl),
    urlList: [...seen].slice(0, INDEXNOW_MAX_URLS),
  };
}

/** Pulls the <loc> URLs out of a sitemap.xml string. */
export function parseSitemapUrls(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}

/**
 * Sends the payload. Never throws: returns the HTTP status (200 or 202 is success),
 * or null when there was nothing to send or the request failed.
 */
export async function submitToIndexNow(
  urls: string[],
  fetchImpl: typeof fetch = fetch,
): Promise<number | null> {
  const payload = buildIndexNowPayload(urls);
  if (payload.urlList.length === 0) return null;
  try {
    const res = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    if (res.status !== 200 && res.status !== 202) {
      console.error(`IndexNow: unexpected HTTP ${res.status}`);
    }
    return res.status;
  } catch (e) {
    console.error(`IndexNow: request failed: ${(e as Error).message}`);
    return null;
  }
}
