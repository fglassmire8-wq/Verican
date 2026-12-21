import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { vaultStatusLabel } from "./homepage-status";

describe("vaultStatusLabel", () => {
  it("uses the live approved-review and product counts", () => {
    assert.equal(
      vaultStatusLabel({ approvedReviews: 12, products: 9 }),
      "12 approved reviews · 9 products in The Vault",
    );
  });

  it("uses singular words for a count of one", () => {
    assert.equal(
      vaultStatusLabel({ approvedReviews: 1, products: 1 }),
      "1 approved review · 1 product in The Vault",
    );
  });

  it("does not invent a count when The Vault is empty", () => {
    assert.equal(vaultStatusLabel({ approvedReviews: 0, products: 0 }), "No approved reviews in The Vault yet");
  });
});
