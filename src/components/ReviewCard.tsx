import Link from "next/link";
import { formatDate, formatPrice, isTrustedReview, verdictLabel } from "@/lib/utils";
import { LikeButton } from "@/components/LikeButton";
import { ReviewComments } from "@/components/ReviewComments";
import { StarRating } from "@/components/StarRating";
import { VisitorRating } from "@/components/VisitorRating";
import { formatReviewerRating, halvesToStars } from "@/lib/rating";
import { ReviewPreviewThumb } from "@/components/ReviewPreviewMedia";
import type { PublicReviewComment } from "@/lib/review-comments";
import type { PreviewPhoto } from "@/lib/review-preview";

type ReviewCardProps = {
  review: {
    id: string;
    notes: string;
    verdict: string;
    amount: string;
    priceCents: number;
    currency: string;
    priceIncludesTax?: boolean;
    pricePerGramCents?: number | null;
    harvestDate: string | null;
    expDate: string | null;
    thcPercent: number | null;
    thcaPercent: number | null;
    topTerpene: string | null;
    batchId?: string | null;
    coaUrl?: string | null;
    coaFileName?: string | null;
    status: string;
    createdAt: Date;
    rating: number | null;
    user: { name: string; role: string; affiliateStatus: string };
    store: { name: string; city: string; state: string } | null;
    likes: { userId: string }[];
  };
  currentUserId?: string;
  visitorAverage?: number | null;
  visitorCount?: number;
  visitorHalves?: number | null;
  interactiveRatings?: boolean;
  previewPhoto?: PreviewPhoto | null;
  comments?: PublicReviewComment[];
  canComment?: boolean;
  editHref?: string | null;
};

export function ReviewCard({
  review,
  currentUserId,
  visitorAverage = null,
  visitorCount = 0,
  visitorHalves = null,
  interactiveRatings = false,
  previewPhoto = null,
  comments,
  canComment = false,
  editHref = null,
}: ReviewCardProps) {
  const trusted = isTrustedReview(review.status, review.user);
  const liked = currentUserId
    ? review.likes.some((like) => like.userId === currentUserId)
    : false;

  return (
    <article
      className={`border p-5 sm:p-6 ${
        trusted ? "border-line bg-panel" : "border-dashed border-muted/40 bg-panel-2"
      }`}
    >
      <div className="flex flex-wrap items-start gap-3 justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {previewPhoto ? (
            <ReviewPreviewThumb
              photo={previewPhoto}
              sizes="4.5rem"
              className="h-16 w-16 shrink-0 rounded-[10px] sm:h-20 sm:w-20"
            />
          ) : null}
          <div className="min-w-0">
          <p className="font-display text-xl text-cream">{review.user.name}</p>
          <p className="text-xs uppercase tracking-[0.18em] text-muted mt-1">
            {trusted ? "Verified affiliate" : "Unverified member review"}
            {review.user.role === "OWNER" ? " · Founder" : ""}
          </p>
          <p className="text-sm text-cream mt-2">Purchased {formatDate(review.createdAt)}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          {review.verdict === "BUY" || review.verdict === "DONT_BUY" ? (
            <span
              className={`text-sm tracking-[0.16em] uppercase ${
                review.verdict === "BUY" ? "text-buy" : "text-dont"
              }`}
            >
              {verdictLabel(review.verdict)}
            </span>
          ) : null}
          {editHref ? (
            <Link
              href={editHref}
              className="border border-gold px-3 py-1.5 text-xs tracking-[0.12em] uppercase text-gold hover:bg-gold hover:text-ink"
            >
              Edit review
            </Link>
          ) : null}
        </div>
      </div>

      {review.notes.trim() ? (
      <p className="mt-5 text-[17px] leading-relaxed text-cream/90 whitespace-pre-wrap">
        {review.notes}
      </p>
      ) : null}

      <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-muted">
        {review.store ? (
        <div>
          <dt className="uppercase tracking-widest text-[10px] text-gold">Bought</dt>
          <dd>
            {[review.store.name, review.store.city, review.store.state]
              .filter((part) => part && part.trim())
              .join(", ")}
          </dd>
        </div>
        ) : null}
        {review.amount.trim() || review.priceCents > 0 || review.pricePerGramCents != null ? (
        <div>
          <dt className="uppercase tracking-widest text-[10px] text-gold">Amount / price</dt>
          <dd>
            {[
              review.amount.trim() || null,
              review.priceCents > 0
                ? `${formatPrice(review.priceCents, review.currency)}${
                    review.priceIncludesTax ? " out the door" : " plus tax"
                  }`
                : null,
              review.pricePerGramCents != null
                ? `${formatPrice(review.pricePerGramCents, review.currency)}/g`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </dd>
        </div>
        ) : null}
        {review.harvestDate ? (
          <div>
            <dt className="uppercase tracking-widest text-[10px] text-gold">Label harvest</dt>
            <dd>{review.harvestDate}</dd>
          </div>
        ) : null}
        {review.expDate ? (
          <div>
            <dt className="uppercase tracking-widest text-[10px] text-gold">Label exp</dt>
            <dd>{review.expDate}</dd>
          </div>
        ) : null}
        {review.thcPercent != null ? (
          <div>
            <dt className="uppercase tracking-widest text-[10px] text-gold">Total THC</dt>
            <dd>{review.thcPercent}%</dd>
          </div>
        ) : null}
        {review.thcaPercent != null ? (
          <div>
            <dt className="uppercase tracking-widest text-[10px] text-gold">THCa</dt>
            <dd>{review.thcaPercent}%</dd>
          </div>
        ) : null}
        {review.topTerpene ? (
          <div className="sm:col-span-2">
            <dt className="uppercase tracking-widest text-[10px] text-gold">Terpene percentage</dt>
            <dd>{review.topTerpene}</dd>
          </div>
        ) : null}
        {review.batchId ? (
          <div className="sm:col-span-2">
            <dt className="uppercase tracking-widest text-[10px] text-gold">Batch ID</dt>
            <dd>{review.batchId}</dd>
          </div>
        ) : null}
        {review.coaUrl ? (
          <div className="sm:col-span-2">
            <dt className="uppercase tracking-widest text-[10px] text-gold">C.O.A.</dt>
            <dd>
              <a
                href={review.coaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold hover:text-gold-bright underline"
              >
                View C.O.A.{review.coaFileName ? ` (${review.coaFileName})` : ""}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
      {review.harvestDate || review.expDate ? (
        <p className="mt-3 text-xs text-muted">
          Harvest and exp are printed on the package. They are not the date this review
          was posted.
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-end gap-4">
        {trusted ? (
          <LikeButton
            reviewId={review.id}
            initialCount={review.likes.length}
            initialLiked={liked}
            canLike={Boolean(currentUserId)}
          />
        ) : (
          <p className="text-xs text-muted">Not counted in trusted rank</p>
        )}
      </div>

      {review.rating != null ? (
        <div className="mt-5 border-t border-line pt-4">
          <p className="uppercase tracking-widest text-[10px] text-gold">Reviewer rating</p>
          <div className="mt-1">
            <StarRating
              value={halvesToStars(review.rating)}
              size={20}
              idPrefix={`reviewer-${review.id}`}
              label={formatReviewerRating(review.rating)}
            />
          </div>
        </div>
      ) : null}

      <div className={review.rating != null ? "mt-4" : "mt-5 border-t border-line pt-4"}>
        <VisitorRating
          reviewId={review.id}
          average={visitorAverage}
          count={visitorCount}
          visitorHalves={visitorHalves}
          interactive={interactiveRatings}
        />
      </div>

      {comments ? (
        <ReviewComments reviewId={review.id} comments={comments} canComment={canComment} />
      ) : null}
    </article>
  );
}
