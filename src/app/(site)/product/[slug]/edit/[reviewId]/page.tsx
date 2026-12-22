import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { ReviewContentEditForm } from "@/components/ReviewContentEditForm";
import { canEditReview, reviewEditPath } from "@/lib/review-edit";
import { prisma } from "@/lib/prisma";
import { publicUrl } from "@/lib/public-origin";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit review" };

export default async function ProductReviewEditPage({
  params,
}: {
  params: Promise<{ slug: string; reviewId: string }>;
}) {
  const { slug, reviewId } = await params;
  const session = await getSession();
  const originRequest = { headers: await headers() };
  if (!session?.user?.id) {
    redirect(
      publicUrl(`/login?callbackUrl=${reviewEditPath(slug, reviewId)}`, originRequest).toString(),
    );
  }

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: {
      store: true,
      product: true,
      photos: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!review || review.product.slug !== slug) notFound();
  if (!canEditReview(session.user, review)) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <p className="text-[11px] uppercase tracking-[0.12em] text-gold">Edit review</p>
      <h1 className="font-display text-4xl mt-2">{review.product.strain}</h1>
      <p className="mt-2 text-sm text-muted">
        Update the written review and add more photos for this product.
      </p>
      <div className="mt-8">
        <ReviewContentEditForm
          productSlug={slug}
          isOwner={session.user.role === "OWNER"}
          labelState={review.product.labelState}
          photos={review.photos.map((photo) => ({
            id: photo.id,
            path: photo.path,
            alt: photo.alt,
          }))}
          review={{
            ...review,
            createdAt: review.createdAt.toISOString(),
          }}
        />
      </div>
      <p className="mt-8 text-sm">
        <Link href={`/product/${slug}`} className="text-gold hover:text-gold-bright underline">
          ← Back to product
        </Link>
      </p>
    </div>
  );
}
