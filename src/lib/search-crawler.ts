/**
 * User-agent fragments for well-known search engine crawlers.
 *
 * Matched case-insensitively as substrings. Each fragment is specific to a
 * crawler: ordinary browser user agents (Chrome, Safari, Firefox, Edge,
 * Yandex Browser, the DuckDuckGo browser, Sogou's browser) do not contain them.
 * This does not verify crawler IP ranges. Public pages are served to every
 * user agent; the client age-gate popup uses this list to skip known crawlers.
 */
const SEARCH_CRAWLER_MARKERS = [
  // Google Search, image/news/video bots, Search Console, and Google's other fetchers.
  "googlebot",
  "google-inspectiontool",
  "storebot-google",
  "googleother",
  // Bing, including the legacy msnbot token and link-preview fetches.
  "bingbot",
  "msnbot",
  "bingpreview",
  "duckduckbot",
  "applebot",
  // Yahoo
  "slurp",
  "baiduspider",
  // Yandex crawlers. Yandex Browser identifies as YaBrowser, and the Yandex
  // Search app as YandexSearch/, so these tokens do not match those visitors.
  "yandexbot",
  "yandeximages",
  "yandexvideo",
  "yandexmobilebot",
  "yandexwebmaster",
  "exabot",
  "seznambot",
  "petalbot",
  "mojeekbot",
  "qwantify",
  "qwantbot",
  "amazonbot",
  "coccocbot",
  "naverbot",
  // Naver's current crawler: "Yeti/1.1". The slash avoids a bare "yeti" match.
  "yeti/",
  "ia_archiver",
  "teoma",
] as const;

function isSogouSpider(ua: string): boolean {
  // Sogou's browser uses tokens like SogouMobileBrowser and must stay gated.
  // Its crawlers are "Sogou web spider", "Sogou-Test-Spider", and similar.
  return ua.includes("sogou") && ua.includes("spider");
}

export function isSearchCrawler(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  if (!ua.trim()) return false;
  if (SEARCH_CRAWLER_MARKERS.some((marker) => ua.includes(marker))) return true;
  return isSogouSpider(ua);
}
