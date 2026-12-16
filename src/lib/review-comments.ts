import { isTrustedAffiliate } from "@/lib/utils";

export const REVIEW_COMMENT_MAX_LENGTH = 2000;

export type PublicReviewComment = {
  id: string;
  body: string;
  createdAt: string;
  user: { name: string; role: string; affiliateStatus: string };
};

/**
 * Who may post a comment. This is the site's existing verified-affiliate
 * check: founder, or affiliateStatus VERIFIED. Ordinary members, pending
 * applications, and rejected applications cannot post.
 */
export function canPostReviewComment(
  user: { role: string; affiliateStatus: string; disabled?: boolean } | null | undefined,
): boolean {
  if (!user || user.disabled) return false;
  return isTrustedAffiliate(user);
}

export function normalizeReviewCommentBody(
  raw: unknown,
): { body: string } | { error: string } {
  if (typeof raw !== "string") {
    return { error: "Write a comment before submitting." };
  }
  const body = raw.trim();
  if (!body) return { error: "Write a comment before submitting." };
  if (body.length > REVIEW_COMMENT_MAX_LENGTH) {
    return { error: `Comments can be up to ${REVIEW_COMMENT_MAX_LENGTH} characters.` };
  }
  return { body };
}
