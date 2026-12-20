import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canEditReview,
  photoOnlyAfterNotesSave,
  reviewEditPath,
} from "./review-edit";

describe("canEditReview", () => {
  const review = { userId: "author-1" };

  it("allows the founder to edit any review", () => {
    assert.equal(canEditReview({ id: "owner-1", role: "OWNER" }, review), true);
  });

  it("allows the reviewer who wrote that review", () => {
    assert.equal(canEditReview({ id: "author-1", role: "MEMBER" }, review), true);
  });

  it("rejects signed-out visitors and unrelated members", () => {
    assert.equal(canEditReview(null, review), false);
    assert.equal(canEditReview(undefined, review), false);
    assert.equal(canEditReview({ id: "", role: "MEMBER" }, review), false);
    assert.equal(canEditReview({ id: "other-1", role: "MEMBER" }, review), false);
    assert.equal(canEditReview({ id: "other-1", role: "AFFILIATE" }, review), false);
  });
});

describe("photoOnlyAfterNotesSave", () => {
  it("clears photo-only when written notes are saved", () => {
    assert.equal(photoOnlyAfterNotesSave(true, "Frosty and loud."), false);
  });

  it("keeps photo-only when notes stay empty", () => {
    assert.equal(photoOnlyAfterNotesSave(true, ""), true);
    assert.equal(photoOnlyAfterNotesSave(true, "   \n"), true);
  });

  it("does not turn a written review back into photo-only", () => {
    assert.equal(photoOnlyAfterNotesSave(false, "Still written."), false);
    assert.equal(photoOnlyAfterNotesSave(false, ""), false);
  });
});

describe("reviewEditPath", () => {
  it("points at the product-page edit form for that review", () => {
    assert.equal(
      reviewEditPath("toad-venom-smalls-5g", "rev_123"),
      "/product/toad-venom-smalls-5g/edit/rev_123",
    );
  });
});
