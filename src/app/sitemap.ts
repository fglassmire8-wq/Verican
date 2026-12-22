import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import {
  CANONICAL_SITE_ORIGIN,
  LEGAL_PAGES_LAST_MODIFIED,
  SITEMAP_PUBLIC_PATHS,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

function sitemapUrl(path: string): string {
  return path === "/" ? `${CANONICAL_SITE_ORIGIN}/` : `${CANONICAL_SITE_ORIGIN}${path}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let latestReviewAt: Date | undefined;
  const productEntries: MetadataRoute.Sitemap = [];

  try {
    const [latestReview, products] = await Promise.all([
      prisma.review.findFirst({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      prisma.product.findMany({
        where: { reviews: { some: { status: "APPROVED" } } },
        select: {
          slug: true,
          reviews: {
            where: { status: "APPROVED" },
            select: { createdAt: true },
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        orderBy: { strain: "asc" },
      }),
    ]);

    latestReviewAt = latestReview?.createdAt;
    for (const product of products) {
      // Product has no updatedAt column; the newest approved review is the real change time.
      const lastModified = product.reviews[0]?.createdAt;
      productEntries.push({
        url: sitemapUrl(`/product/${product.slug}`),
        ...(lastModified ? { lastModified } : {}),
      });
    }
  } catch {
    // A missing database at build time should not drop the static public URLs.
  }

  const staticLastModified: Record<(typeof SITEMAP_PUBLIC_PATHS)[number], Date | undefined> = {
    "/": latestReviewAt,
    "/reviews": latestReviewAt,
    "/affiliate": latestReviewAt,
    "/privacy": LEGAL_PAGES_LAST_MODIFIED,
    "/terms": LEGAL_PAGES_LAST_MODIFIED,
  };

  const entries: MetadataRoute.Sitemap = SITEMAP_PUBLIC_PATHS.map((path) => {
    const lastModified = staticLastModified[path];
    return {
      url: sitemapUrl(path),
      ...(lastModified ? { lastModified } : {}),
    };
  });

  return [...entries, ...productEntries];
}
