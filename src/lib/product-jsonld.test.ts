import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildProductJsonLd, serializeJsonLd } from "./product-jsonld";

const written = {
  status: "APPROVED",
  photoOnly: false,
  notes: "Loud nose and a clean burn.",
  rating: 9,
  createdAt: new Date("2026-11-20T15:00:00.000Z"),
  user: { name: "Alex" },
};

describe("buildProductJsonLd", () => {
  it("emits Product with nested approved written reviews", () => {
    const data = buildProductJsonLd({
      slug: "animal-face-rythm",
      strain: "Animal Face",
      brandName: "Rythm",
      imagePath: "/media/review123/01.jpg",
      reviews: [written],
    });

    assert.equal(data["@type"], "Product");
    assert.equal(data.name, "Animal Face");
    assert.deepEqual(data.brand, { "@type": "Brand", name: "Rythm" });
    assert.equal(data.image, "https://greenvaultnj.com/media/review123/01.jpg");
    assert.equal(data.url, "https://greenvaultnj.com/product/animal-face-rythm");
    assert.equal(data.review?.length, 1);
    assert.equal(data.review?.[0]?.author.name, "Alex");
    assert.equal(data.review?.[0]?.reviewBody, "Loud nose and a clean burn.");
    assert.equal(data.review?.[0]?.datePublished, "2026-11-20T15:00:00.000Z");
    assert.equal(data.review?.[0]?.reviewRating?.ratingValue, 4.5);
    assert.equal(data.aggregateRating?.ratingValue, 4.5);
    assert.equal(data.aggregateRating?.reviewCount, 1);
    assert.equal("offers" in data, false);
  });

  it("omits AggregateRating when no approved review has a stored rating", () => {
    const data = buildProductJsonLd({
      slug: "animal-face-rythm",
      strain: "Animal Face",
      brandName: "Rythm",
      reviews: [{ ...written, rating: null }],
    });
    assert.equal(data.review?.[0]?.reviewRating, undefined);
    assert.equal(data.aggregateRating, undefined);
  });

  it("skips photo-only and empty reviews from the Review list", () => {
    const data = buildProductJsonLd({
      slug: "animal-face-rythm",
      strain: "Animal Face",
      brandName: "Rythm",
      reviews: [
        written,
        {
          status: "APPROVED",
          photoOnly: true,
          notes: "",
          rating: 8,
          createdAt: new Date("2026-11-21T15:00:00.000Z"),
          user: { name: "Sam" },
        },
        {
          status: "APPROVED",
          photoOnly: false,
          notes: "   ",
          rating: null,
          createdAt: new Date("2026-11-22T15:00:00.000Z"),
          user: { name: "Riley" },
        },
        {
          status: "PENDING",
          photoOnly: false,
          notes: "Should not appear.",
          rating: 10,
          createdAt: new Date("2026-11-23T15:00:00.000Z"),
          user: { name: "Pending" },
        },
      ],
    });

    assert.equal(data.review?.length, 1);
    assert.equal(data.review?.[0]?.author.name, "Alex");
    // Photo-only approved rating is real stored data, so it can count in the aggregate.
    assert.equal(data.aggregateRating?.reviewCount, 2);
    assert.equal(data.aggregateRating?.ratingValue, 4.3);
  });

  it("does not invent a brand, image, or rating", () => {
    const data = buildProductJsonLd({
      slug: "plain",
      strain: "Plain Flower",
      brandName: "  ",
      imagePath: null,
      reviews: [],
    });
    assert.equal(data.brand, undefined);
    assert.equal(data.image, undefined);
    assert.equal(data.review, undefined);
    assert.equal(data.aggregateRating, undefined);
  });

  it("escapes < in serialized JSON-LD", () => {
    const html = serializeJsonLd(
      buildProductJsonLd({
        slug: "plain",
        strain: "Plain <Flower>",
        brandName: "Brand",
        reviews: [],
      }),
    );
    assert.equal(html.includes("<"), false);
    assert.equal(html.includes("\\u003c"), true);
  });
});
