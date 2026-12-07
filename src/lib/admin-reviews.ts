import { prisma } from "@/lib/prisma";
import { deleteStoredPhoto } from "@/lib/uploads";
import { deleteReviewCoa } from "@/lib/coa";

export const REVIEW_STATUSES = ["APPROVED", "PENDING", "REJECTED", "HIDDEN"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export async function deleteReviewAndFiles(reviewId: string) {
  const photos = await prisma.photo.findMany({ where: { reviewId } });
  for (const photo of photos) {
    await deleteStoredPhoto(photo.path);
  }
  const review = await prisma.review.findUnique({ where: { id: reviewId }, select: { coaUrl: true } });
  await deleteReviewCoa(review?.coaUrl);
  await prisma.review.delete({ where: { id: reviewId } });
}
