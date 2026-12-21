import { isTrustedAffiliate } from "@/lib/utils";

/** How many featured review cards the homepage shows at once. */
export const FEATURED_VISIBLE_COUNT = 3;

/** Auto-rotate interval while the visitor is on the homepage (~8–10 seconds). */
export const FEATURED_ROTATE_MS = 9000;

/** Homepage "From The Vault" teaser cards shown under / beside the featured row. */
export const HOMEPAGE_TEASER_LIMIT = 6;

export type HomepageReviewAuthor = {
  role: string;
  affiliateStatus: string;
};

export type HomepageWrittenReviewLike = {
  status: string;
  photoOnly: boolean;
  notes: string;
  user: HomepageReviewAuthor;
};

/**
 * Homepage featured cards and teasers use the same written-review rule:
 * approved, not photo-only, non-empty notes, verified affiliate or owner.
 */
export function isEligibleHomepageWrittenReview(review: HomepageWrittenReviewLike): boolean {
  return (
    review.status === "APPROVED" &&
    review.photoOnly === false &&
    review.notes.trim().length > 0 &&
    isTrustedAffiliate(review.user)
  );
}

/** Keep the newest review of each product. Input must already be newest-first. */
export function uniqueNewestByProduct<T extends { product: { slug: string } }>(
  reviews: readonly T[],
): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const review of reviews) {
    const slug = review.product.slug;
    if (seen.has(slug)) continue;
    seen.add(slug);
    unique.push(review);
  }
  return unique;
}

export function shuffleCards<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const next = items.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function shouldRotateFeatured(
  count: number,
  size: number = FEATURED_VISIBLE_COUNT,
): boolean {
  return count > size;
}

/** Visible featured trio. Wraps so leftover cards still appear in a later set. */
export function featuredVisibleWindow<T>(
  items: readonly T[],
  offset: number,
  size: number = FEATURED_VISIBLE_COUNT,
): T[] {
  if (items.length <= size) return items.slice();
  const start = ((offset % items.length) + items.length) % items.length;
  const visible: T[] = [];
  for (let i = 0; i < size; i += 1) {
    visible.push(items[(start + i) % items.length]);
  }
  return visible;
}

export function nextFeaturedOffset(
  offset: number,
  length: number,
  size: number = FEATURED_VISIBLE_COUNT,
): number {
  if (length <= size) return 0;
  return (offset + size) % length;
}

export function featuredVisibleHasUniqueProducts(
  cards: readonly { slug: string }[],
): boolean {
  return new Set(cards.map((card) => card.slug)).size === cards.length;
}

/** Newest teasers that are not in the currently visible featured trio. */
export function excludeVisibleFeatured<T extends { slug: string }>(
  teasers: readonly T[],
  featured: readonly { slug: string }[],
  limit: number = HOMEPAGE_TEASER_LIMIT,
): T[] {
  const blocked = new Set(featured.map((card) => card.slug));
  return teasers.filter((card) => !blocked.has(card.slug)).slice(0, limit);
}
