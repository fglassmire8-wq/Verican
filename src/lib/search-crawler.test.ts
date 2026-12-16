import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isSearchCrawler } from "./search-crawler";

const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const GOOGLEBOT_SMARTPHONE =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7390.122 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BINGBOT = "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
const DUCKDUCKBOT = "DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)";
const APPLEBOT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)";
const SLURP = "Mozilla/5.0 (compatible; Yahoo! Slurp; http://help.yahoo.com/help/us/ysearch/slurp)";
const BAIDU = "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)";
const YANDEX = "Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)";
const SOGOU = "Sogou web spider/4.0(+http://www.sogou.com/docs/help/webmasters.htm#07)";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0";
const EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
const YANDEX_BROWSER =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 YaBrowser/24.1.0.0 Safari/537.36";
const YANDEX_SEARCH_APP =
  "Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.104 Mobile Safari/537.36 YandexSearch/22.11";
const DUCKDUCKGO_BROWSER =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 DuckDuckGo/7";
const SOGOU_BROWSER =
  "Mozilla/5.0 (Linux; Android 12; M2012K11AC) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.104 Mobile Safari/537.36 SogouMobileBrowser/12.0.0";

describe("isSearchCrawler", () => {
  it("recognizes major search crawlers", () => {
    for (const ua of [
      GOOGLEBOT,
      GOOGLEBOT_SMARTPHONE,
      "Mozilla/5.0 (compatible; Googlebot-Image/1.0)",
      "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)",
      "Mozilla/5.0 (X11; Linux x86_64; Storebot-Google/1.0) AppleWebKit/537.36 Chrome/79.0.3945.88 Safari/537.36",
      "Mozilla/5.0 (compatible; GoogleOther)",
      BINGBOT,
      "msnbot/2.0b (+http://search.msn.com/msnbot.htm)",
      DUCKDUCKBOT,
      APPLEBOT,
      SLURP,
      BAIDU,
      YANDEX,
      "Mozilla/5.0 (compatible; YandexImages/3.0; +http://yandex.com/bots)",
      SOGOU,
      "Sogou-Test-Spider/4.0",
      "Mozilla/5.0 (compatible; Exabot/3.0; +http://www.exabot.com/go/robot)",
      "Mozilla/5.0 (compatible; SeznamBot/4.0; +https://o-seznam.cz/)",
      "Mozilla/5.0 (compatible; PetalBot;+https://webmaster.petalsearch.com/site/petalbot)",
      "Mozilla/5.0 (compatible; MojeekBot/0.11; +https://www.mojeek.com/bot.html)",
      "Mozilla/5.0 (compatible; Qwantify/1.0; +https://www.qwant.com/)",
      "Mozilla/5.0 (compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)",
      "Mozilla/5.0 (compatible; coccocbot-web/1.0; +http://help.coccoc.com/searchengine)",
      "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)",
      "Mozilla/5.0 (compatible; NaverBot/1.0; +http://help.naver.com/robots/)",
      "ia_archiver (+http://www.alexa.com/site/help/webmasters; crawler@alexa.com)",
    ]) {
      assert.equal(isSearchCrawler(ua), true, ua);
    }
  });

  it("matches crawler tokens regardless of case", () => {
    assert.equal(isSearchCrawler("googlebot"), true);
    assert.equal(isSearchCrawler("GOOGLEBOT"), true);
    assert.equal(isSearchCrawler("compatible; BingBot/2.0"), true);
  });

  it("does not treat ordinary browsers as crawlers", () => {
    for (const ua of [
      CHROME,
      SAFARI,
      FIREFOX,
      EDGE,
      YANDEX_BROWSER,
      YANDEX_SEARCH_APP,
      DUCKDUCKGO_BROWSER,
      SOGOU_BROWSER,
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
    ]) {
      assert.equal(isSearchCrawler(ua), false, ua);
    }
  });

  it("does not treat a missing or generic user agent as a crawler", () => {
    assert.equal(isSearchCrawler(null), false);
    assert.equal(isSearchCrawler(undefined), false);
    assert.equal(isSearchCrawler(""), false);
    assert.equal(isSearchCrawler("   "), false);
    assert.equal(isSearchCrawler("curl/8.7.1"), false);
    assert.equal(isSearchCrawler("bot"), false);
    assert.equal(isSearchCrawler("Google"), false);
  });
});
