/**
 * Who may edit a review, and how written notes interact with photo-only entries.
 *
 * Photo-only reviews are catalog photos with no written text. Product pages
 * hide those entries from the written-review list. Saving real notes must
 * clear photoOnly so the text can appear. Empty notes leave photo-only
 * entries unchanged.
 */

export function canEditReview(
  user: { id: string; role: string } | null | undefined,
  review: { userId: string },
): boolean {
  if (!user?.id) return false;
  if (user.role === "OWNER") return true;
  return user.id === review.userId;
}

export function normalizeReviewNotes(value: unknown): string {
  return String(value ?? "").trim();
}

/** After a notes save: written text publishes the review; empty notes keep photo-only. */
export function photoOnlyAfterNotesSave(currentlyPhotoOnly: boolean, notes: string): boolean {
  if (normalizeReviewNotes(notes)) return false;
  return currentlyPhotoOnly;
}

export function reviewEditPath(productSlug: string, reviewId: string): string {
  return `/product/${productSlug}/edit/${reviewId}`;
}
