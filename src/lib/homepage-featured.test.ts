import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FEATURED_VISIBLE_COUNT,
  excludeVisibleFeatured,
  featuredVisibleHasUniqueProducts,
  featuredVisibleWindow,
  isEligibleHomepageWrittenReview,
  nextFeaturedOffset,
  shouldRotateFeatured,
  shuffleCards,
  uniqueNewestByProduct,
} from "./homepage-featured";

const owner = { role: "OWNER", affiliateStatus: "VERIFIED" };
const verified = { role: "AFFILIATE", affiliateStatus: "VERIFIED" };
const member = { role: "MEMBER", affiliateStatus: "NONE" };

describe("isEligibleHomepageWrittenReview", () => {
  it("accepts approved written reviews from the owner or a verified affiliate", () => {
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "APPROVED",
        photoOnly: false,
        notes: "Frosty and loud.",
        user: owner,
      }),
      true,
    );
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "APPROVED",
        photoOnly: false,
        notes: "Would buy again.",
        user: verified,
      }),
      true,
    );
  });

  it("rejects photo-only reviews, empty notes, pending reviews, and unverified authors", () => {
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "APPROVED",
        photoOnly: true,
        notes: "",
        user: owner,
      }),
      false,
    );
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "APPROVED",
        photoOnly: true,
        notes: "Has text but is still marked photo-only.",
        user: owner,
      }),
      false,
    );
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "APPROVED",
        photoOnly: false,
        notes: "   \n",
        user: owner,
      }),
      false,
    );
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "PENDING",
        photoOnly: false,
        notes: "Waiting on approval.",
        user: verified,
      }),
      false,
    );
    assert.equal(
      isEligibleHomepageWrittenReview({
        status: "APPROVED",
        photoOnly: false,
        notes: "Member note.",
        user: member,
      }),
      false,
    );
  });
});

describe("uniqueNewestByProduct", () => {
  it("keeps the first (newest) review of each product slug", () => {
    const reviews = [
      { id: "new-a", product: { slug: "max-ac" } },
      { id: "b", product: { slug: "thai-wedding-cake" } },
      { id: "old-a", product: { slug: "max-ac" } },
    ];
    assert.deepEqual(
      uniqueNewestByProduct(reviews).map((review) => review.id),
      ["new-a", "b"],
    );
  });
});

describe("featured rotation", () => {
  const cards = ["a", "b", "c", "d", "e", "f", "g"].map((slug) => ({ slug }));

  it("does not rotate when there are three or fewer eligible reviews", () => {
    assert.equal(shouldRotateFeatured(0), false);
    assert.equal(shouldRotateFeatured(3), false);
    assert.equal(shouldRotateFeatured(4), true);
    assert.deepEqual(
      featuredVisibleWindow(cards.slice(0, 3), 0).map((card) => card.slug),
      ["a", "b", "c"],
    );
    assert.equal(nextFeaturedOffset(0, 3), 0);
  });

  it("advances to the next set of three and wraps leftover cards", () => {
    assert.deepEqual(
      featuredVisibleWindow(cards, 0).map((card) => card.slug),
      ["a", "b", "c"],
    );
    assert.equal(nextFeaturedOffset(0, cards.length), FEATURED_VISIBLE_COUNT);
    assert.deepEqual(
      featuredVisibleWindow(cards, 3).map((card) => card.slug),
      ["d", "e", "f"],
    );
    assert.deepEqual(
      featuredVisibleWindow(cards, 6).map((card) => card.slug),
      ["g", "a", "b"],
    );
  });

  it("never puts the same product in one visible trio", () => {
    const window = featuredVisibleWindow(cards, 6);
    assert.equal(featuredVisibleHasUniqueProducts(window), true);
    assert.equal(window.length, FEATURED_VISIBLE_COUNT);
  });

  it("shuffles without dropping or duplicating cards", () => {
    let n = 0;
    const random = () => {
      n += 1;
      return (n * 0.17) % 1;
    };
    const shuffled = shuffleCards(cards, random);
    assert.equal(shuffled.length, cards.length);
    assert.deepEqual(
      shuffled.map((card) => card.slug).sort(),
      cards.map((card) => card.slug).sort(),
    );
  });
});

describe("excludeVisibleFeatured", () => {
  it("leaves featured products out of the teaser row and keeps the teaser limit", () => {
    const teasers = ["a", "b", "c", "d", "e", "f", "g", "h"].map((slug) => ({ slug }));
    const featured = [{ slug: "b" }, { slug: "d" }, { slug: "f" }];
    assert.deepEqual(
      excludeVisibleFeatured(teasers, featured, 6).map((card) => card.slug),
      ["a", "c", "e", "g", "h"],
    );
  });
});
