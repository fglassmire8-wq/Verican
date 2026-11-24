/** Display-only snippet of review text for listing previews. Does not change stored notes. */

export const REVIEW_TEASER_MIN = 120;
export const REVIEW_TEASER_MAX = 160;

export function reviewTextTeaser(notes: string | null | undefined): string | null {
  const text = String(notes ?? "").replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (text.length <= REVIEW_TEASER_MAX) return text;
  const window = text.slice(0, REVIEW_TEASER_MAX);
  const breakAt = window.lastIndexOf(" ");
  const cut = breakAt >= REVIEW_TEASER_MIN ? breakAt : REVIEW_TEASER_MAX;
  return `${text.slice(0, cut).trimEnd()}…`;
}

export type PreviewPhoto = { path: string; alt: string };

export function previewPhotoForReview(
  photo: PreviewPhoto | null | undefined,
  fallback: PreviewPhoto | null | undefined,
): PreviewPhoto | null {
  return photo ?? fallback ?? null;
}
