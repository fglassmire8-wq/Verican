import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isAgeGateExemptPath } from "./age-gate";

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

  it("still gates catalog pages", () => {
    for (const path of ["/", "/reviews", "/product/animal-face-rythm", "/affiliate", "/login", "/join"]) {
      assert.equal(isAgeGateExemptPath(path), false, path);
    }
  });
});
