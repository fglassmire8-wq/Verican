import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CANONICAL_SITE_ORIGIN,
  SITEMAP_EXCLUDED_PATHS,
  SITEMAP_PUBLIC_PATHS,
  canonicalUrl,
  isSitemapExcludedPath,
  latestDate,
} from "./seo";

describe("canonical URLs", () => {
  it("always uses the non-www HTTPS origin", () => {
    assert.equal(CANONICAL_SITE_ORIGIN, "https://greenvaultnj.com");
    assert.equal(canonicalUrl("/"), "https://greenvaultnj.com/");
    assert.equal(canonicalUrl("/reviews"), "https://greenvaultnj.com/reviews");
    assert.equal(
      canonicalUrl("/product/animal-face-rythm"),
      "https://greenvaultnj.com/product/animal-face-rythm",
    );
  });
});

describe("sitemap public paths", () => {
  it("lists indexable public pages only", () => {
    assert.deepEqual([...SITEMAP_PUBLIC_PATHS], [
      "/",
      "/reviews",
      "/affiliate",
      "/privacy",
      "/terms",
    ]);
  });

  it("excludes /age, /login, and /join", () => {
    for (const path of ["/age", "/login", "/join"]) {
      assert.equal(isSitemapExcludedPath(path), true, path);
      assert.equal((SITEMAP_PUBLIC_PATHS as readonly string[]).includes(path), false, path);
    }
    assert.deepEqual([...SITEMAP_EXCLUDED_PATHS], ["/age", "/login", "/join"]);
  });

  it("picks the latest real timestamp instead of request time", () => {
    const older = new Date("2026-11-01T00:00:00.000Z");
    const newer = new Date("2026-12-15T12:00:00.000Z");
    assert.equal(latestDate([older, newer, null])?.toISOString(), newer.toISOString());
    assert.equal(latestDate([]), undefined);
  });
});
