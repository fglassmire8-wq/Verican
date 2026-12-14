import { prisma } from "@/lib/prisma";
import { isTrustedAffiliate } from "@/lib/utils";
import { halvesToStars } from "@/lib/rating";
import { reviewTextTeaser } from "@/lib/review-preview";
import { HOMEPAGE_FEATURED, type FeaturedPick } from "@/lib/homepage-featured.config";

/**
 * Homepage teaser cards. Read from the database at request time.
 *
 * Only approved, written reviews by verified affiliates (or the founder) are
 * shown, newest first. Photo-only reviews are not teasers because they have no
 * text. Missing fields stay null so the card leaves them out instead of
 * inventing anything.
 */
export const HOMEPAGE_REVIEW_LIMIT = 6;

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

export async function getHomepageReviewCards(
  limit = HOMEPAGE_REVIEW_LIMIT,
  /** Product slugs shown elsewhere on the page (the featured row); left out here. */
  excludeSlugs: readonly string[] = [],
): Promise<HomepageReviewCard[]> {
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

  return reviews
    .filter((review) => isTrustedAffiliate(review.user))
    .filter((review) => review.notes.trim().length > 0)
    .filter((review) => !excludeSlugs.includes(review.product.slug))
    .slice(0, limit)
    .map((review) => {
      const store = review.store
        ? [review.store.name, review.store.city, review.store.state]
            .map((part) => part?.trim())
            .filter(Boolean)
            .join(", ")
        : "";
      const photo = review.photos[0] ?? null;
      return {
        id: review.id,
        slug: review.product.slug,
        productName: review.product.strain,
        brand: review.product.brand.name?.trim() || null,
        excerpt: reviewTextTeaser(review.notes) ?? review.notes.trim(),
        ratingStars: review.rating != null ? halvesToStars(review.rating) : null,
        dispensary: store || null,
        photo: photo ? { path: photo.path, alt: photo.alt } : null,
      };
    });
}

export type FeaturedReviewCard = {
  id: string;
  slug: string;
  productName: string;
  brand: string | null;
  /** Full review text exactly as stored, or null for a photo-only review. */
  text: string | null;
  /** Reviewer rating in stars (0.5–5), or null when the review has none. */
  ratingStars: number | null;
  dispensary: string | null;
  /** Review batch ID, else the product's batch ID; null when neither is set. */
  batchId: string | null;
  coaUrl: string | null;
  coaFileName: string | null;
  photo: { path: string; alt: string } | null;
};

/**
 * Hand-picked featured cards, in the order of HOMEPAGE_FEATURED. Each card is
 * the product's newest approved review by a verified affiliate or the founder.
 * Every field is read from the database untouched; missing ones stay null.
 */
export async function getFeaturedReviewCards(
  picks: readonly FeaturedPick[] = HOMEPAGE_FEATURED,
): Promise<FeaturedReviewCard[]> {
  const cards: FeaturedReviewCard[] = [];
  for (const pick of picks) {
    const review = (
      await prisma.review.findMany({
        where: { status: "APPROVED", product: { slug: pick.slug } },
        include: {
          user: { select: { role: true, affiliateStatus: true } },
          store: true,
          product: { include: { brand: true } },
          photos: { orderBy: { sortOrder: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      })
    ).find((candidate) => isTrustedAffiliate(candidate.user));
    if (!review) continue;

    const store = review.store
      ? [review.store.name, review.store.city, review.store.state]
          .map((part) => part?.trim())
          .filter(Boolean)
          .join(", ")
      : "";
    const wanted = review.photos.find((photo) => photo.path.split("/").pop() === pick.photo);
    const photo = wanted ?? review.photos[0] ?? null;
    cards.push({
      id: review.id,
      slug: review.product.slug,
      productName: review.product.strain,
      brand: review.product.brand.name?.trim() || null,
      text: review.photoOnly || !review.notes.trim() ? null : review.notes,
      ratingStars: review.rating != null ? halvesToStars(review.rating) : null,
      dispensary: store || null,
      batchId: review.batchId?.trim() || review.product.batchId?.trim() || null,
      coaUrl: review.coaUrl || null,
      coaFileName: review.coaFileName || null,
      photo: photo ? { path: photo.path, alt: photo.alt } : null,
    });
  }
  return cards;
}
