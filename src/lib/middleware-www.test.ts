import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { config, middleware } from "../middleware";

const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const BINGBOT = "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
const UPTIMEROBOT = "Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)";

function request(url: string, headers: Record<string, string>) {
  return new NextRequest(url, { headers });
}

function matcherPattern(): RegExp {
  const source = config.matcher[0];
  return new RegExp(`^${source}$`);
}

describe("middleware www redirect", () => {
  it("returns 301 from www to apex for crawlers before any other logic", () => {
    const response = middleware(
      request("https://www.greenvaultnj.com/reviews?state=nj", {
        host: "www.greenvaultnj.com",
        "user-agent": GOOGLEBOT,
      }),
    );
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("location"), "https://greenvaultnj.com/reviews?state=nj");
  });

  it("returns 301 from www to apex for ordinary browsers", () => {
    const response = middleware(
      request("https://www.greenvaultnj.com/product/animal-face-rythm?ref=nav", {
        host: "www.greenvaultnj.com",
        "user-agent": CHROME,
      }),
    );
    assert.equal(response.status, 301);
    assert.equal(
      response.headers.get("location"),
      "https://greenvaultnj.com/product/animal-face-rythm?ref=nav",
    );
  });
});

describe("middleware public pages", () => {
  it("returns 200 for public pages without gv_21, regardless of user-agent", () => {
    for (const path of ["/", "/reviews", "/product/animal-face-rythm", "/affiliate", "/login"]) {
      for (const userAgent of [CHROME, GOOGLEBOT, BINGBOT, UPTIMEROBOT]) {
        const response = middleware(
          request(`https://greenvaultnj.com${path}`, {
            host: "greenvaultnj.com",
            "user-agent": userAgent,
          }),
        );
        assert.equal(response.status, 200, `${path} ${userAgent}`);
        assert.equal(response.headers.get("location"), null, `${path} ${userAgent}`);
      }
    }
  });

  it("does not 307 an unverified browser on the apex host to /age", () => {
    const response = middleware(
      request("https://greenvaultnj.com/reviews", {
        host: "greenvaultnj.com",
        "user-agent": CHROME,
      }),
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("location"), null);
  });

  it("still lets a known crawler through on the apex host", () => {
    const response = middleware(
      request("https://greenvaultnj.com/reviews", {
        host: "greenvaultnj.com",
        "user-agent": GOOGLEBOT,
      }),
    );
    assert.equal(response.status, 200);
  });
});

describe("middleware matcher", () => {
  it("keeps api excluded so review photo uploads are not capped at 10MB", () => {
    assert.match(config.matcher[0], /\(\?!api\|/);
    const matcher = matcherPattern();
    assert.equal(matcher.test("/api/reviews"), false);
    assert.equal(matcher.test("/api/age"), false);
    assert.equal(matcher.test("/reviews"), true);
    assert.equal(matcher.test("/"), true);
  });
});
