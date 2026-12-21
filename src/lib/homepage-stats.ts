import { prisma } from "@/lib/prisma";
import { parseLabelState } from "@/lib/label-state";
import { vaultStatusLabel } from "@/lib/homepage-status";

export { vaultStatusLabel };

/**
 * Live homepage counts and cover photos. Every number is read from approved
 * reviews in the database. Missing photos stay out of the list.
 */
export type HomepageCoverPhoto = { path: string; alt: string };

export type HomepageVaultStats = {
  approvedReviews: number;
  products: number;
  njReviews: number;
  paReviews: number;
  unconfirmedReviews: number;
  photos: HomepageCoverPhoto[];
};

export async function getHomepageVaultStats(photoLimit = 6): Promise<HomepageVaultStats> {
  const reviews = await prisma.review.findMany({
    where: { status: "APPROVED" },
    select: {
      productId: true,
      product: { select: { labelState: true } },
      photos: { orderBy: { sortOrder: "asc" }, select: { path: true, alt: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const productIds = new Set<string>();
  let njReviews = 0;
  let paReviews = 0;
  let unconfirmedReviews = 0;
  const photos: HomepageCoverPhoto[] = [];
  const seen = new Set<string>();

  for (const review of reviews) {
    productIds.add(review.productId);
    const state = parseLabelState(review.product.labelState);
    if (state === "NJ") njReviews += 1;
    else if (state === "PA") paReviews += 1;
    else unconfirmedReviews += 1;

    for (const photo of review.photos) {
      if (photos.length >= photoLimit) break;
      const path = photo.path?.trim();
      if (!path || seen.has(path)) continue;
      seen.add(path);
      photos.push({ path, alt: photo.alt?.trim() || "Green Vault review photo" });
    }
  }

  return {
    approvedReviews: reviews.length,
    products: productIds.size,
    njReviews,
    paReviews,
    unconfirmedReviews,
    photos,
  };
}
