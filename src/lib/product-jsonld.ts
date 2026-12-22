import { halvesToStars } from "./rating";
import { absolutePublicUrl, canonicalUrl } from "./seo";

export type ProductJsonLdReview = {
  status: string;
  photoOnly: boolean;
  notes: string;
  rating: number | null;
  createdAt: Date;
  user: { name: string };
};

export type ProductJsonLdInput = {
  slug: string;
  strain: string;
  brandName: string | null | undefined;
  imagePath?: string | null;
  reviews: ProductJsonLdReview[];
};

type JsonLdReview = {
  "@type": "Review";
  author: { "@type": "Person"; name: string };
  datePublished: string;
  reviewBody?: string;
  reviewRating?: {
    "@type": "Rating";
    ratingValue: number;
    bestRating: number;
    worstRating: number;
  };
};

export type ProductJsonLd = {
  "@context": "https://schema.org";
  "@type": "Product";
  name: string;
  url: string;
  brand?: { "@type": "Brand"; name: string };
  image?: string;
  review?: JsonLdReview[];
  aggregateRating?: {
    "@type": "AggregateRating";
    ratingValue: number;
    reviewCount: number;
    bestRating: number;
    worstRating: number;
  };
};

const BEST_RATING = 5;
const WORST_RATING = 0.5;

function approvedReviews(reviews: ProductJsonLdReview[]): ProductJsonLdReview[] {
  return reviews.filter((review) => review.status === "APPROVED");
}

function writtenBody(review: ProductJsonLdReview): string | null {
  if (review.photoOnly) return null;
  const text = review.notes.trim();
  return text ? text : null;
}

function starRating(halves: number | null): number | null {
  if (halves == null) return null;
  if (!Number.isFinite(halves) || halves <= 0) return null;
  return halvesToStars(halves);
}

function jsonLdReview(review: ProductJsonLdReview): JsonLdReview | null {
  const body = writtenBody(review);
  if (!body) return null;
  const author = review.user.name.trim();
  if (!author) return null;

  const entry: JsonLdReview = {
    "@type": "Review",
    author: { "@type": "Person", name: author },
    datePublished: review.createdAt.toISOString(),
    reviewBody: body,
  };

  const stars = starRating(review.rating);
  if (stars != null) {
    entry.reviewRating = {
      "@type": "Rating",
      ratingValue: stars,
      bestRating: BEST_RATING,
      worstRating: WORST_RATING,
    };
  }

  return entry;
}

/**
 * Product JSON-LD from approved database rows only.
 * Omits offers, prices, and any rating that was not stored on an approved review.
 */
export function buildProductJsonLd(input: ProductJsonLdInput): ProductJsonLd {
  const approved = approvedReviews(input.reviews);
  const name = input.strain.trim();
  const data: ProductJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    url: canonicalUrl(`/product/${input.slug}`),
  };

  const brand = input.brandName?.trim();
  if (brand) data.brand = { "@type": "Brand", name: brand };

  const image = absolutePublicUrl(input.imagePath);
  if (image) data.image = image;

  const reviews = approved
    .map(jsonLdReview)
    .filter((review): review is JsonLdReview => review != null);
  if (reviews.length) data.review = reviews;

  const rated = approved
    .map((review) => starRating(review.rating))
    .filter((stars): stars is number => stars != null);
  if (rated.length) {
    const average = rated.reduce((sum, stars) => sum + stars, 0) / rated.length;
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Math.round(average * 10) / 10,
      reviewCount: rated.length,
      bestRating: BEST_RATING,
      worstRating: WORST_RATING,
    };
  }

  return data;
}

/** Safe for a <script type="application/ld+json"> tag. */
export function serializeJsonLd(data: ProductJsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
