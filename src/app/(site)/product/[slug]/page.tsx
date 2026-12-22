import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { categoryLabel } from "@/lib/categories";
import { labelStateName } from "@/lib/label-state";
import { publicLineage } from "@/lib/product-lineage";
import { archivedLineageFor } from "@/lib/strain-genetics";
import { batchIdKey } from "@/lib/batch-id";
import { ProductPhotoEditor } from "@/components/admin/ProductPhotoEditor";
import { ProductDetailsBoxes } from "@/components/ProductDetailsBoxes";
import { isTrustedAffiliate, isTrustedReview, verdictLabel } from "@/lib/utils";
import type { PublicReviewComment } from "@/lib/review-comments";
import { PhotoGallery } from "@/components/PhotoGallery";
import { ReviewCard } from "@/components/ReviewCard";
import { ReviewCoaLink } from "@/components/ReviewCoaLink";
import { getVisitorStats } from "@/lib/review-ratings";
import { canEditReview, reviewEditPath } from "@/lib/review-edit";
import { buildProductJsonLd, serializeJsonLd } from "@/lib/product-jsonld";
import { canonicalAlternates } from "@/lib/seo";
import type { Metadata } from "next";

function publicComments(
  comments: {
    id: string;
    body: string;
    createdAt: Date;
    user: { name: string; role: string; affiliateStatus: string };
  }[],
): PublicReviewComment[] {
  return comments.map((comment) => ({
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    user: comment.user,
  }));
}

function productShareDescription(strain: string, brand: string) {
  return `User opinions of ${strain} by ${brand}. Independent 21+ reviews. Green Vault is not a store and does not sell cannabis.`;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      reviews: {
        where: { status: "APPROVED" },
        include: { photos: { orderBy: { sortOrder: "asc" }, take: 1 } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!product) return { title: "Page not found" };
  const title = product.brand.name ? `${product.strain} — ${product.brand.name}` : product.strain;
  const description = product.brand.name
    ? productShareDescription(product.strain, product.brand.name)
    : `Photos of ${product.strain}. Independent 21+ reviews. Green Vault is not a store and does not sell cannabis.`;
  const photo = product.reviews.flatMap((review) => review.photos)[0];
  return {
    title,
    description,
    alternates: canonicalAlternates(`/product/${product.slug}`),
    openGraph: {
      title,
      description,
      images: photo ? [{ url: photo.path, alt: photo.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: photo ? [photo.path] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getSession();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      reviews: {
        where: { status: "APPROVED" },
        include: {
          user: true,
          store: true,
          photos: { orderBy: { sortOrder: "asc" } },
          likes: true,
          comments: {
            orderBy: { createdAt: "asc" },
            include: {
              user: { select: { name: true, role: true, affiliateStatus: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) notFound();

  const visitorStats = await getVisitorStats(
    product.reviews.map((review) => review.id),
    { includeVisitor: true },
  );

  const written = product.reviews.filter((review) => !review.photoOnly);
  const trusted = written.filter((review) =>
    isTrustedReview(review.status, review.user),
  );
  const member = written.filter(
    (review) => !isTrustedReview(review.status, review.user),
  );
  const photos = product.reviews.flatMap((review) => review.photos);
  const uniquePhotos = photos.filter(
    (photo, i) => photos.findIndex((p) => p.path === photo.path) === i,
  );

  const buy = trusted.filter((r) => r.verdict === "BUY").length;
  const dont = trusted.filter((r) => r.verdict === "DONT_BUY").length;
  const likes = trusted.reduce((sum, r) => sum + r.likes.length, 0);
  const archived = publicLineage(product.lineage)
    ? null
    : await archivedLineageFor(product.strain);
  const isFounder = session?.user?.role === "OWNER";
  const canComment = Boolean(session?.user?.id && isTrustedAffiliate(session.user));
  const editor = session?.user?.id
    ? { id: session.user.id, role: session.user.role }
    : null;
  const photoOnlyReviews = product.reviews.filter((review) => review.photoOnly);
  const manageReview =
    product.reviews.find((review) => review.photoOnly) ?? product.reviews[0] ?? null;
  const photoOnlySize = product.reviews.find((review) => review.photoOnly && review.amount)?.amount ?? "";
  const batchKey = batchIdKey(product.batchId);
  const sameBatch = batchKey
    ? (
        await prisma.product.findMany({
          where: { id: { not: product.id }, batchId: { not: null } },
          select: { slug: true, strain: true, batchId: true },
        })
      )
        .filter((item) => batchIdKey(item.batchId) === batchKey)
        .map((item) => ({ slug: item.slug, strain: item.strain }))
    : [];
  const reviewerSubmitted = isFounder
    ? Array.from(
        new Set(
          product.reviews
            .map((review) => review.batchId)
            .filter((value): value is string => Boolean(value && value.trim())),
        ),
      )
    : [];
  const jsonLd = serializeJsonLd(
    buildProductJsonLd({
      slug: product.slug,
      strain: product.strain,
      brandName: product.brand.name,
      imagePath: uniquePhotos[0]?.path ?? null,
      reviews: product.reviews.map((review) => ({
        status: review.status,
        photoOnly: review.photoOnly,
        notes: review.notes,
        rating: review.rating,
        createdAt: review.createdAt,
        user: { name: review.user.name },
      })),
    }),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <h1 className="font-display text-4xl sm:text-5xl">{product.strain}</h1>
      <p className="mt-2 text-muted text-sm">
        {categoryLabel(product.category)}
        {labelStateName(product.labelState) ? ` · ${labelStateName(product.labelState)} label` : ""}
        {photoOnlySize ? ` · ${photoOnlySize}` : ""}
      </p>
      <ProductDetailsBoxes
        productId={product.id}
        strain={product.strain}
        brandName={product.brand.name}
        brandLegalName={product.brand.legalName}
        brandLicense={product.brand.license}
        brandLocation={product.brand.location}
        lineage={publicLineage(product.lineage)}
        archivedLineage={archived}
        batchId={product.batchId}
        sameBatch={sameBatch}
        reviewerSubmitted={reviewerSubmitted}
        labelState={product.labelState}
        isFounder={isFounder}
      />

      <ReviewCoaLink
        coas={product.reviews
          .filter((review) => review.photoOnly && review.status === "APPROVED" && review.coaUrl)
          .map((review) => ({ url: review.coaUrl as string, fileName: review.coaFileName }))}
      />

      {trusted.length === 0 ? (
        uniquePhotos.length ? (
          <p className="mt-4 text-sm text-muted">No written review yet.</p>
        ) : (
          <p className="mt-4 text-sm text-cream/80">No verified-affiliate reviews yet.</p>
        )
      ) : (
        <>
          <p className="mt-4 text-sm text-cream/80">
            {`${trusted.length} verified review${trusted.length === 1 ? "" : "s"} · ${buy} ${verdictLabel("BUY")}${
              dont ? ` · ${dont} ${verdictLabel("DONT_BUY")}` : ""
            } · ${likes} like${likes === 1 ? "" : "s"}`}
          </p>
          <p className="mt-1 text-xs text-muted">
            Trusted rank uses approved verified-affiliate reviews only. There is no invented score.
          </p>
        </>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <PhotoGallery
          photos={uniquePhotos.map((p) => ({ path: p.path, alt: p.alt }))}
        />
        <div className="space-y-6">
          {trusted.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              currentUserId={session?.user?.id}
              visitorAverage={visitorStats.get(review.id)?.average ?? null}
              visitorCount={visitorStats.get(review.id)?.count ?? 0}
              visitorHalves={visitorStats.get(review.id)?.visitorHalves ?? null}
              interactiveRatings
              previewPhoto={review.photos[0] ?? uniquePhotos[0] ?? null}
              comments={publicComments(review.comments)}
              canComment={canComment}
              editHref={
                canEditReview(editor, review) ? reviewEditPath(product.slug, review.id) : null
              }
            />
          ))}
        </div>
      </div>

      {photoOnlyReviews.some((review) => canEditReview(editor, review)) ? (
        <div className="mt-6 flex flex-wrap gap-3">
          {photoOnlyReviews
            .filter((review) => canEditReview(editor, review))
            .map((review) => (
              <Link
                key={review.id}
                href={reviewEditPath(product.slug, review.id)}
                className="border border-gold px-4 py-2 text-sm tracking-[0.12em] uppercase text-gold hover:bg-gold hover:text-ink"
              >
                Edit review
              </Link>
            ))}
        </div>
      ) : null}

      {isFounder && manageReview ? (
        <ProductPhotoEditor
          reviewId={manageReview.id}
          photos={manageReview.photos.map((photo) => ({
            id: photo.id,
            path: photo.path,
            alt: photo.alt,
            sortOrder: photo.sortOrder,
          }))}
        />
      ) : null}

      {member.length ? (
        <section className="mt-16">
          <h2 className="font-display text-3xl">Member notes</h2>
          <p className="mt-2 text-sm text-muted max-w-2xl">
            Unverified, unrewarded, and excluded from trusted rank. Shown so you can still
            read what members posted after a purchase.
          </p>
          <div className="mt-6 space-y-4">
            {member.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                currentUserId={session?.user?.id}
                visitorAverage={visitorStats.get(review.id)?.average ?? null}
                visitorCount={visitorStats.get(review.id)?.count ?? 0}
                visitorHalves={visitorStats.get(review.id)?.visitorHalves ?? null}
                interactiveRatings
                previewPhoto={review.photos[0] ?? uniquePhotos[0] ?? null}
                comments={publicComments(review.comments)}
                canComment={canComment}
                editHref={
                  canEditReview(editor, review) ? reviewEditPath(product.slug, review.id) : null
                }
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
