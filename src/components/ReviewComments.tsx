"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  REVIEW_COMMENT_MAX_LENGTH,
  type PublicReviewComment,
} from "@/lib/review-comments";
import { formatDate, roleLabel } from "@/lib/utils";

export function ReviewComments({
  reviewId,
  comments: initialComments,
  canComment,
}: {
  reviewId: string;
  comments: PublicReviewComment[];
  canComment: boolean;
}) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [seenIds, setSeenIds] = useState(initialComments.map((comment) => comment.id).join("|"));
  const nextIds = initialComments.map((comment) => comment.id).join("|");
  if (seenIds !== nextIds) {
    setSeenIds(nextIds);
    setComments(initialComments);
  }

  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canComment) return;
    setPending(true);
    setError("");
    const res = await fetch(`/api/reviews/${reviewId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: draft }),
    });
    const data = await res.json().catch(() => ({}));
    setPending(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not post this comment.");
      return;
    }
    const comment = data.comment as PublicReviewComment | undefined;
    if (comment?.id) {
      setComments((current) =>
        current.some((item) => item.id === comment.id) ? current : [...current, comment],
      );
    }
    setDraft("");
    router.refresh();
  }

  return (
    <section className="mt-5 border-t border-line pt-4" aria-label="Comments">
      <h3 className="font-display text-lg text-cream">Comments</h3>
      {comments.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No comments yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {comments.map((comment) => (
            <li key={comment.id} className="border border-line bg-panel-2 px-4 py-3">
              <p className="text-sm text-cream">{comment.user.name}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted">
                {roleLabel(comment.user.role, comment.user.affiliateStatus)}
                {" · "}
                {formatDate(new Date(comment.createdAt))}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-cream/90">
                {comment.body}
              </p>
            </li>
          ))}
        </ul>
      )}

      {canComment ? (
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <label className="block text-sm">
            <span className="text-[11px] uppercase tracking-[0.2em] text-gold">Comment</span>
            <textarea
              name="body"
              required
              maxLength={REVIEW_COMMENT_MAX_LENGTH}
              rows={4}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write a comment"
              className="mt-1 w-full resize-y border border-line bg-panel px-3 py-3 outline-none focus:border-gold"
            />
          </label>
          {error ? <p className="text-sm text-dont">{error}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="border border-gold bg-gold px-5 py-2.5 text-sm uppercase tracking-[0.16em] text-ink disabled:opacity-60"
          >
            {pending ? "Posting…" : "Post comment"}
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted">Only verified members can comment.</p>
      )}
    </section>
  );
}
