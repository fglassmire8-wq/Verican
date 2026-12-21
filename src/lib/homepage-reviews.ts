import { prisma } from "@/lib/prisma";
import { halvesToStars } from "@/lib/rating";
import { reviewTextTeaser } from "@/lib/review-preview";
import {
  isEligibleHomepageWrittenReview,
  uniqueNewestByProduct,
} from "@/lib/homepage-featured";

/**
 * Homepage review cards. Read from the database at request time.
 *
 * Only approved, written reviews by verified affiliates (or the founder) are
 * shown. Photo-only reviews are left out because they have no text. Missing
 * fields stay null so the card leaves them out instead of inventing anything.
 */
export type HomepageReviewCard = {
  id: string;
  slug: string;
  /** Product title as stored (Product.strain is the product name on this site). */
  productName: string;
  brand: string | null;
  excerpt: string;
  /** Reviewer rating in stars (0.5–5), or null when the review has none. */
  ratingStars: number | null;
  /** Dispensary, "Name, City, ST", or null when the review has no store. */
  dispensary: string | null;
  photo: { path: string; alt: string } | null;
};

export type FeaturedReviewCard = {
  id: string;
  slug: string;
  productName: string;
  brand: string | null;
  /** Full review text exactly as stored. Featured cards are written reviews only. */
  text: string;
  /** Reviewer rating in stars (0.5–5), or null when the review has none. */
  ratingStars: number | null;
  dispensary: string | null;
  /** Review batch ID, else the product's batch ID; null when neither is set. */
  batchId: string | null;
  coaUrl: string | null;
  coaFileName: string | null;
  photo: { path: string; alt: string } | null;
};

type HomepageReviewRecord = {
  id: string;
  notes: string;
  rating: number | null;
  batchId: string | null;
  coaUrl: string | null;
  coaFileName: string | null;
  photoOnly: boolean;
  status: string;
  user: { role: string; affiliateStatus: string };
  store: { name: string; city: string; state: string } | null;
  product: {
    slug: string;
    strain: string;
    batchId: string | null;
    brand: { name: string };
  };
  photos: { path: string; alt: string }[];
};

function formatDispensary(
  store: { name: string; city: string; state: string } | null,
): string | null {
  if (!store) return null;
  const label = [store.name, store.city, store.state]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
  return label || null;
}

function coverPhoto(photos: { path: string; alt: string }[]): { path: string; alt: string } | null {
  const photo = photos[0] ?? null;
  return photo ? { path: photo.path, alt: photo.alt } : null;
}

function toTeaserCard(review: HomepageReviewRecord): HomepageReviewCard {
  return {
    id: review.id,
    slug: review.product.slug,
    productName: review.product.strain,
    brand: review.product.brand.name?.trim() || null,
    excerpt: reviewTextTeaser(review.notes) ?? review.notes.trim(),
    ratingStars: review.rating != null ? halvesToStars(review.rating) : null,
    dispensary: formatDispensary(review.store),
    photo: coverPhoto(review.photos),
  };
}

function toFeaturedCard(review: HomepageReviewRecord): FeaturedReviewCard {
  return {
    id: review.id,
    slug: review.product.slug,
    productName: review.product.strain,
    brand: review.product.brand.name?.trim() || null,
    text: review.notes,
    ratingStars: review.rating != null ? halvesToStars(review.rating) : null,
    dispensary: formatDispensary(review.store),
    batchId: review.batchId?.trim() || review.product.batchId?.trim() || null,
    coaUrl: review.coaUrl || null,
    coaFileName: review.coaFileName || null,
    photo: coverPhoto(review.photos),
  };
}

/**
 * Approved written reviews by a verified affiliate or the founder, newest first,
 * one card per product. Photo-only reviews and empty notes are excluded.
 */
async function loadEligibleWrittenReviews(): Promise<HomepageReviewRecord[]> {
  const reviews = await prisma.review.findMany({
    where: { status: "APPROVED", photoOnly: false },
    include: {
      user: { select: { role: true, affiliateStatus: true } },
      store: true,
      product: { include: { brand: true } },
      photos: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return uniqueNewestByProduct(reviews.filter((review) => isEligibleHomepageWrittenReview(review)));
}

/** Featured pool plus teaser candidates from the same written-review set. */
export async function getHomepageWrittenReviewPools(): Promise<{
  featured: FeaturedReviewCard[];
  teasers: HomepageReviewCard[];
}> {
  const reviews = await loadEligibleWrittenReviews();
  return {
    featured: reviews.map(toFeaturedCard),
    teasers: reviews.map(toTeaserCard),
  };
}
