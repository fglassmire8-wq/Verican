import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  REVIEW_COMMENT_MAX_LENGTH,
  canPostReviewComment,
  normalizeReviewCommentBody,
} from "./review-comments";

describe("canPostReviewComment", () => {
  it("allows a verified affiliate and the founder", () => {
    assert.equal(
      canPostReviewComment({ role: "AFFILIATE", affiliateStatus: "VERIFIED" }),
      true,
    );
    assert.equal(
      canPostReviewComment({ role: "MEMBER", affiliateStatus: "VERIFIED" }),
      true,
    );
    assert.equal(
      canPostReviewComment({ role: "OWNER", affiliateStatus: "NONE" }),
      true,
    );
    assert.equal(
      canPostReviewComment({ role: "OWNER", affiliateStatus: "VERIFIED" }),
      true,
    );
  });

  it("rejects ordinary members and unverified affiliate applications", () => {
    assert.equal(canPostReviewComment(null), false);
    assert.equal(canPostReviewComment(undefined), false);
    assert.equal(
      canPostReviewComment({ role: "MEMBER", affiliateStatus: "NONE" }),
      false,
    );
    assert.equal(
      canPostReviewComment({ role: "AFFILIATE", affiliateStatus: "PENDING" }),
      false,
    );
    assert.equal(
      canPostReviewComment({ role: "AFFILIATE", affiliateStatus: "REJECTED" }),
      false,
    );
    assert.equal(
      canPostReviewComment({ role: "AFFILIATE", affiliateStatus: "NONE" }),
      false,
    );
    assert.equal(
      canPostReviewComment({
        role: "AFFILIATE",
        affiliateStatus: "VERIFIED",
        disabled: true,
      }),
      false,
    );
  });
});

describe("normalizeReviewCommentBody", () => {
  it("trims a usable comment", () => {
    assert.deepEqual(normalizeReviewCommentBody("  hello  "), { body: "hello" });
  });

  it("rejects empty and oversized comments", () => {
    assert.deepEqual(normalizeReviewCommentBody("   "), {
      error: "Write a comment before submitting.",
    });
    assert.deepEqual(normalizeReviewCommentBody(12), {
      error: "Write a comment before submitting.",
    });
    const tooLong = "a".repeat(REVIEW_COMMENT_MAX_LENGTH + 1);
    const result = normalizeReviewCommentBody(tooLong);
    assert.ok("error" in result);
  });
});
