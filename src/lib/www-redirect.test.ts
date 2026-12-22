import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isWwwSiteHost,
  requestHostname,
  wwwToApexRedirectUrl,
} from "./www-redirect";

function headers(map: Record<string, string>) {
  return {
    get(name: string) {
      return map[name] ?? map[name.toLowerCase()] ?? null;
    },
  };
}

describe("wwwToApexRedirectUrl", () => {
  it("301-targets the apex HTTPS URL and keeps path and query", () => {
    const url = wwwToApexRedirectUrl({
      headers: headers({ host: "www.greenvaultnj.com" }),
      pathname: "/reviews",
      search: "?state=nj&category=flower",
    });
    assert.equal(url?.toString(), "https://greenvaultnj.com/reviews?state=nj&category=flower");
  });

  it("uses x-forwarded-host when Railway terminates TLS", () => {
    const url = wwwToApexRedirectUrl({
      headers: headers({
        host: "greenvault.up.railway.app",
        "x-forwarded-host": "www.greenvaultnj.com",
      }),
      pathname: "/product/animal-face-rythm",
      search: "",
    });
    assert.equal(url?.toString(), "https://greenvaultnj.com/product/animal-face-rythm");
  });

  it("strips a port and ignores host casing", () => {
    assert.equal(requestHostname(headers({ host: "WWW.GreenVaultNJ.com:443" })), "www.greenvaultnj.com");
    assert.equal(isWwwSiteHost("WWW.greenvaultnj.com"), true);
    const url = wwwToApexRedirectUrl({
      headers: headers({ host: "WWW.greenvaultnj.com:443" }),
      pathname: "/",
      search: "",
    });
    assert.equal(url?.toString(), "https://greenvaultnj.com/");
  });

  it("does not redirect the apex host or unrelated hosts", () => {
    assert.equal(
      wwwToApexRedirectUrl({
        headers: headers({ host: "greenvaultnj.com" }),
        pathname: "/reviews",
        search: "?state=pa",
      }),
      null,
    );
    assert.equal(
      wwwToApexRedirectUrl({
        headers: headers({ host: "localhost:3000" }),
        pathname: "/",
        search: "",
      }),
      null,
    );
  });

  it("preserves the exact pathname, including nested public files", () => {
    const url = wwwToApexRedirectUrl({
      headers: headers({ host: "www.greenvaultnj.com" }),
      pathname: "/sitemap.xml",
      search: "",
    });
    assert.equal(url?.pathname, "/sitemap.xml");
    assert.equal(url?.origin, "https://greenvaultnj.com");
  });
});
