import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { REVIEW_TEASER_MAX, REVIEW_TEASER_MIN, reviewTextTeaser } from "./review-preview";

describe("reviewTextTeaser", () => {
  it("returns null for empty or whitespace-only notes", () => {
    assert.equal(reviewTextTeaser(""), null);
    assert.equal(reviewTextTeaser("   \n\t  "), null);
    assert.equal(reviewTextTeaser(null), null);
    assert.equal(reviewTextTeaser(undefined), null);
  });

  it("returns short notes unchanged, collapsing whitespace", () => {
    assert.equal(reviewTextTeaser("  Pretty  loud  nose.  "), "Pretty loud nose.");
  });

  it("cuts at a word boundary between 120 and 160 characters", () => {
    const words = Array.from({ length: 40 }, (_, i) => `word${String(i + 1).padStart(2, "0")}`);
    const text = words.join(" ");
    assert.ok(text.length > REVIEW_TEASER_MAX);
    const teaser = reviewTextTeaser(text);
    assert.ok(teaser);
    assert.ok(teaser.endsWith("…"));
    const body = teaser.slice(0, -1);
    assert.ok(body.length >= REVIEW_TEASER_MIN);
    assert.ok(body.length <= REVIEW_TEASER_MAX);
    assert.equal(body.includes(" "), true);
    assert.equal(text.startsWith(body), true);
    assert.equal(body.endsWith(" "), false);
  });

  it("does not invent text when there is no review body", () => {
    assert.equal(reviewTextTeaser(""), null);
  });
});
