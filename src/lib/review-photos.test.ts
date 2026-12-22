import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_REVIEW_PHOTOS,
  appendPhotoFiles,
  checkReviewPhotoFiles,
  mergeSelectedPhotoFiles,
  ownerLabelStateFromReviewEdit,
  photoFilesFromForm,
  remainingReviewPhotoSlots,
  reviewPhotoUploadAccess,
} from "./review-photos";

function fakeFile(name: string, size: number, type = "image/jpeg", lastModified = 1) {
  return { name, size, type, lastModified };
}

describe("checkReviewPhotoFiles", () => {
  it("requires at least one photo when adding to a review", () => {
    const result = checkReviewPhotoFiles([]);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.error, "Choose at least one photo.");
  });

  it("allows JPEG, PNG, and WebP under 10MB within the 8-photo cap", () => {
    assert.equal(checkReviewPhotoFiles([fakeFile("a.jpg", 1000, "image/jpeg")]).ok, true);
    assert.equal(checkReviewPhotoFiles([fakeFile("b.png", 1000, "image/png")]).ok, true);
    assert.equal(checkReviewPhotoFiles([fakeFile("c.webp", 1000, "image/webp")]).ok, true);
  });

  it("rejects files over 10MB and unsupported types", () => {
    const tooBig = checkReviewPhotoFiles([fakeFile("big.jpg", 10 * 1024 * 1024 + 1)]);
    assert.equal(tooBig.ok, false);
    if (!tooBig.ok) assert.equal(tooBig.error, "Each photo must be 10MB or smaller.");

    const gif = checkReviewPhotoFiles([fakeFile("x.gif", 100, "image/gif")]);
    assert.equal(gif.ok, false);
    if (!gif.ok) assert.equal(gif.error, "Photos must be JPEG, PNG, or WebP.");
  });

  it("enforces the 8-photo limit against photos already on the review", () => {
    assert.equal(remainingReviewPhotoSlots(6), 2);
    assert.equal(remainingReviewPhotoSlots(8), 0);
    assert.equal(remainingReviewPhotoSlots(MAX_REVIEW_PHOTOS + 2), 0);

    const over = checkReviewPhotoFiles(
      [fakeFile("a.jpg", 10), fakeFile("b.jpg", 10), fakeFile("c.jpg", 10)],
      { existingCount: 6 },
    );
    assert.equal(over.ok, false);
    if (!over.ok) assert.equal(over.error, "Up to 8 photos.");

    const full = checkReviewPhotoFiles([fakeFile("a.jpg", 10)], { existingCount: 8 });
    assert.equal(full.ok, false);
    if (!full.ok) assert.equal(full.error, "This review already has 8 photos.");
  });
});

describe("mergeSelectedPhotoFiles", () => {
  it("appends new files and skips duplicates", () => {
    const first = fakeFile("one.jpg", 10, "image/jpeg", 1);
    const second = fakeFile("two.jpg", 20, "image/jpeg", 2);
    const merged = mergeSelectedPhotoFiles([first], [first, second], 8);
    assert.deepEqual(merged.files, [first, second]);
    assert.equal(merged.error, undefined);
  });

  it("caps the selection and reports the limit", () => {
    const current = [fakeFile("one.jpg", 10, "image/jpeg", 1)];
    const incoming = [
      fakeFile("two.jpg", 20, "image/jpeg", 2),
      fakeFile("three.jpg", 30, "image/jpeg", 3),
    ];
    const merged = mergeSelectedPhotoFiles(current, incoming, 2);
    assert.equal(merged.files.length, 2);
    assert.equal(merged.error, "Up to 2 photos.");
  });
});

describe("appendPhotoFiles", () => {
  it("replaces any photos already on the FormData with the React state files", () => {
    const data = new FormData();
    data.append("photos", new File(["old"], "old.jpg", { type: "image/jpeg" }));
    data.append("notes", "keep me");
    const next = new File(["new"], "new.jpg", { type: "image/jpeg" });
    appendPhotoFiles(data, [next]);
    const photos = data.getAll("photos");
    assert.equal(photos.length, 1);
    assert.equal((photos[0] as File).name, "new.jpg");
    assert.equal(data.get("notes"), "keep me");
  });
});

describe("photoFilesFromForm", () => {
  it("keeps only non-empty photo files from the upload form", () => {
    const form = new FormData();
    form.append("photos", new File(["abc"], "keep.jpg", { type: "image/jpeg" }));
    form.append("photos", new File([], "empty.jpg", { type: "image/jpeg" }));
    form.append("notes", "ignore");
    const files = photoFilesFromForm(form);
    assert.equal(files.length, 1);
    assert.equal(files[0]?.name, "keep.jpg");
  });
});

describe("reviewPhotoUploadAccess", () => {
  const review = { userId: "author-1" };

  it("lets the founder add photos to any review", () => {
    assert.deepEqual(reviewPhotoUploadAccess({ id: "owner-1", role: "OWNER" }, review), { ok: true });
  });

  it("lets the review author add photos to their own review", () => {
    assert.deepEqual(reviewPhotoUploadAccess({ id: "author-1", role: "MEMBER" }, review), { ok: true });
  });

  it("rejects signed-out users, disabled accounts, and unrelated members", () => {
    assert.deepEqual(reviewPhotoUploadAccess(null, review), {
      ok: false,
      status: 401,
      error: "Sign in required.",
    });
    assert.deepEqual(reviewPhotoUploadAccess({ id: "author-1", role: "MEMBER", disabled: true }, review), {
      ok: false,
      status: 401,
      error: "Sign in required.",
    });
    assert.deepEqual(reviewPhotoUploadAccess({ id: "other-1", role: "MEMBER" }, review), {
      ok: false,
      status: 403,
      error: "You can only add photos to your own review.",
    });
    assert.deepEqual(reviewPhotoUploadAccess({ id: "author-1", role: "MEMBER" }, null), {
      ok: false,
      status: 404,
      error: "Review not found.",
    });
  });
});

describe("ownerLabelStateFromReviewEdit", () => {
  it("ignores a missing labelState field so ordinary review saves stay unchanged", () => {
    assert.deepEqual(ownerLabelStateFromReviewEdit({ role: "MEMBER" }, { notes: "ok" }), {
      ok: true,
      update: false,
    });
  });

  it("lets the founder update label state from Edit Review", () => {
    assert.deepEqual(ownerLabelStateFromReviewEdit({ role: "OWNER" }, { labelState: "PA" }), {
      ok: true,
      update: true,
      labelState: "PA",
    });
  });

  it("rejects label state changes from a review author who is not the founder", () => {
    assert.deepEqual(ownerLabelStateFromReviewEdit({ role: "MEMBER" }, { labelState: "NJ" }), {
      ok: false,
      status: 403,
      error: "Founder only.",
    });
  });
});
