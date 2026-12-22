import { canEditReview } from "@/lib/review-edit";

/** Matches the original review-submit limits. */
export const MAX_REVIEW_PHOTOS = 8;
export const MAX_REVIEW_PHOTO_BYTES = 10 * 1024 * 1024;
export const ALLOWED_REVIEW_PHOTO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
]);

export type ReviewPhotoFileLike = {
  size: number;
  type: string;
  name?: string;
  lastModified?: number;
};

export function remainingReviewPhotoSlots(existingCount: number): number {
  return Math.max(0, MAX_REVIEW_PHOTOS - existingCount);
}

export function checkReviewPhotoFiles(
  files: ReviewPhotoFileLike[],
  options: { existingCount?: number; requireAtLeastOne?: boolean } = {},
): { ok: true } | { ok: false; error: string } {
  const existingCount = options.existingCount ?? 0;
  const requireAtLeastOne = options.requireAtLeastOne !== false;

  if (requireAtLeastOne && files.length === 0) {
    return { ok: false, error: "Choose at least one photo." };
  }
  if (existingCount + files.length > MAX_REVIEW_PHOTOS) {
    if (remainingReviewPhotoSlots(existingCount) === 0) {
      return { ok: false, error: `This review already has ${MAX_REVIEW_PHOTOS} photos.` };
    }
    return { ok: false, error: `Up to ${MAX_REVIEW_PHOTOS} photos.` };
  }
  for (const file of files) {
    if (file.size > MAX_REVIEW_PHOTO_BYTES) {
      return { ok: false, error: "Each photo must be 10MB or smaller." };
    }
    if (file.type && !ALLOWED_REVIEW_PHOTO_TYPES.has(file.type) && file.type !== "application/octet-stream") {
      return { ok: false, error: "Photos must be JPEG, PNG, or WebP." };
    }
  }
  return { ok: true };
}

export function photoFileKey(file: ReviewPhotoFileLike): string {
  return `${file.name ?? ""}:${file.size}:${file.lastModified ?? 0}`;
}

/**
 * Append newly chosen files onto the current selection. Duplicate files
 * (same name, size, and lastModified) are skipped. Extra files past maxCount
 * are dropped and reported.
 */
export function mergeSelectedPhotoFiles<T extends ReviewPhotoFileLike>(
  current: T[],
  incoming: T[],
  maxCount: number,
): { files: T[]; error?: string } {
  const seen = new Set(current.map(photoFileKey));
  const next = [...current];
  for (const file of incoming) {
    const key = photoFileKey(file);
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(file);
  }
  if (next.length > maxCount) {
    return {
      files: next.slice(0, maxCount),
      error: `Up to ${maxCount} photo${maxCount === 1 ? "" : "s"}.`,
    };
  }
  return { files: next };
}

export function appendPhotoFiles(data: FormData, files: File[], field = "photos"): void {
  data.delete(field);
  for (const file of files) data.append(field, file);
}

export function photoFilesFromForm(form: FormData, field = "photos"): File[] {
  return form.getAll(field).filter((item): item is File => item instanceof File && item.size > 0);
}

export function reviewPhotoUploadAccess(
  user: { id: string; role: string; disabled?: boolean } | null | undefined,
  review: { userId: string } | null,
): { ok: true } | { ok: false; status: number; error: string } {
  if (!user?.id || user.disabled) {
    return { ok: false, status: 401, error: "Sign in required." };
  }
  if (!review) {
    return { ok: false, status: 404, error: "Review not found." };
  }
  if (!canEditReview(user, review)) {
    return { ok: false, status: 403, error: "You can only add photos to your own review." };
  }
  return { ok: true };
}

export function ownerLabelStateFromReviewEdit(
  user: { role: string } | null | undefined,
  body: Record<string, unknown>,
):
  | { ok: true; update: false }
  | { ok: true; update: true; labelState: unknown }
  | { ok: false; status: number; error: string } {
  if (body.labelState === undefined) return { ok: true, update: false };
  if (user?.role !== "OWNER") {
    return { ok: false, status: 403, error: "Founder only." };
  }
  return { ok: true, update: true, labelState: body.labelState };
}
