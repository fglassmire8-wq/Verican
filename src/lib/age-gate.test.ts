import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AGE_COOKIE_MAX_AGE,
  ageConfirmationCookieString,
  hasAgeConfirmationCookie,
  isAgeGateBot,
  isAgeGateExemptPath,
  shouldShowClientAgeGate,
} from "./age-gate";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BINGBOT = "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
const UPTIMEROBOT = "Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)";
const FACEBOOK = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";

describe("isAgeGateExemptPath", () => {
  it("keeps the previous public exemptions", () => {
    for (const path of [
      "/age",
      "/privacy",
      "/terms",
      "/robots.txt",
      "/sitemap.xml",
      "/favicon.ico",
      "/api/age",
      "/uploads/max-ac/01.jpg",
      "/media/abc/01.jpg",
      "/opengraph-image",
      "/twitter-image",
      "/vault-interior.jpg",
    ]) {
      assert.equal(isAgeGateExemptPath(path), true, path);
    }
  });

  it("still treats catalog pages as gated for the client popup", () => {
    for (const path of ["/", "/reviews", "/product/animal-face-rythm", "/affiliate", "/login", "/join"]) {
      assert.equal(isAgeGateExemptPath(path), false, path);
    }
  });
});

describe("client age-gate visibility", () => {
  it("shows for a normal browser without the gv_21 cookie", () => {
    assert.equal(
      shouldShowClientAgeGate({
        pathname: "/",
        cookieHeader: "",
        userAgent: CHROME,
        webdriver: false,
      }),
      true,
    );
    assert.equal(
      shouldShowClientAgeGate({
        pathname: "/reviews",
        cookieHeader: "gv_vid=abc",
        userAgent: CHROME,
      }),
      true,
    );
    assert.equal(
      shouldShowClientAgeGate({
        pathname: "/product/animal-face-rythm",
        userAgent: CHROME,
      }),
      true,
    );
  });

  it("hides after the visitor confirms 21+", () => {
    assert.equal(hasAgeConfirmationCookie("gv_21=1"), true);
    assert.equal(hasAgeConfirmationCookie("foo=1; gv_21=1; bar=2"), true);
    assert.equal(hasAgeConfirmationCookie("gv_21=0"), false);
    assert.equal(
      shouldShowClientAgeGate({
        pathname: "/",
        cookieHeader: "gv_21=1",
        userAgent: CHROME,
      }),
      false,
    );
  });

  it("skips legal pages and the /age route", () => {
    for (const pathname of ["/age", "/privacy", "/terms", "/privacy/extra"]) {
      assert.equal(
        shouldShowClientAgeGate({
          pathname,
          cookieHeader: "",
          userAgent: CHROME,
        }),
        false,
        pathname,
      );
    }
  });

  it("skips known crawlers, preview bots, monitors, and webdriver", () => {
    assert.equal(isAgeGateBot({ userAgent: GOOGLEBOT }), true);
    assert.equal(isAgeGateBot({ userAgent: BINGBOT }), true);
    assert.equal(isAgeGateBot({ userAgent: UPTIMEROBOT }), true);
    assert.equal(isAgeGateBot({ userAgent: FACEBOOK }), true);
    assert.equal(isAgeGateBot({ userAgent: CHROME, webdriver: true }), true);
    assert.equal(isAgeGateBot({ userAgent: CHROME, webdriver: false }), false);

    for (const userAgent of [GOOGLEBOT, BINGBOT, UPTIMEROBOT, FACEBOOK]) {
      assert.equal(
        shouldShowClientAgeGate({
          pathname: "/",
          cookieHeader: "",
          userAgent,
        }),
        false,
        userAgent,
      );
    }
    assert.equal(
      shouldShowClientAgeGate({
        pathname: "/",
        cookieHeader: "",
        userAgent: CHROME,
        webdriver: true,
      }),
      false,
    );
  });

  it("writes a first-party gv_21 cookie with path, max-age, and SameSite", () => {
    assert.equal(AGE_COOKIE_MAX_AGE, 60 * 60 * 24 * 365);
    assert.equal(
      ageConfirmationCookieString(),
      "gv_21=1; Path=/; Max-Age=31536000; SameSite=Lax",
    );
    assert.equal(
      ageConfirmationCookieString({ secure: true }),
      "gv_21=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
    );
  });
});
