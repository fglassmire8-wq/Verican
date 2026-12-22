import { optimizeImageForWeb } from "@/lib/optimize-image";
import { prisma } from "@/lib/prisma";
import { checkReviewPhotoFiles } from "@/lib/review-photos";
import { writeReviewPhoto } from "@/lib/uploads";

export { photoFilesFromForm } from "@/lib/review-photos";

export async function addPhotosToReview(
  review: {
    id: string;
    photos: { sortOrder: number }[];
    product: { strain: string };
  },
  files: File[],
): Promise<
  | { ok: true; photos: { id: string; path: string; sortOrder: number }[] }
  | { ok: false; error: string }
> {
  const check = checkReviewPhotoFiles(files, { existingCount: review.photos.length });
  if (!check.ok) return check;

  const start = review.photos.reduce((max, photo) => Math.max(max, photo.sortOrder), -1) + 1;
  const created: { id: string; path: string; sortOrder: number }[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const raw = Buffer.from(await file.arrayBuffer());
    const optimized = await optimizeImageForWeb(raw);
    const filename = `${Date.now()}-${String(start + i).padStart(2, "0")}.${optimized.ext}`;
    const photoPath = await writeReviewPhoto(review.id, filename, optimized.bytes);
    const photo = await prisma.photo.create({
      data: {
        reviewId: review.id,
        path: photoPath,
        alt: `${review.product.strain} photo ${start + i + 1}`,
        sortOrder: start + i,
      },
    });
    created.push({ id: photo.id, path: photo.path, sortOrder: photo.sortOrder });
  }
  return { ok: true, photos: created };
}
