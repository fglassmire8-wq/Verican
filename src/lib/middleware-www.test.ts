import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function request(url: string, headers: Record<string, string>) {
  return new NextRequest(url, { headers });
}

describe("middleware www redirect", () => {
  it("returns 301 from www to apex for crawlers before any age-gate logic", () => {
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

  it("still 307s an unverified browser on the apex host to the age gate", () => {
    const response = middleware(
      request("https://greenvaultnj.com/reviews", {
        host: "greenvaultnj.com",
        "user-agent": CHROME,
      }),
    );
    assert.equal(response.status, 307);
    assert.match(response.headers.get("location") ?? "", /\/age\?next=%2Freviews/);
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
