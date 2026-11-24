import Link from "next/link";
import { ReviewPreviewThumb, ReviewTeaser } from "@/components/ReviewPreviewMedia";
import { ReviewerRatingControl } from "@/components/ReviewerRatingControl";
import { formatReviewerRating } from "@/lib/rating";
import type { PreviewPhoto } from "@/lib/review-preview";
import { isTrustedReview, plural, reviewDeskStatus, verdictLabel } from "@/lib/utils";

type PortalReview = {
  id: string;
  status: string;
  verdict: string;
  rating: number | null;
  createdAt: Date;
  notes: string;
  product: { slug: string; strain: string; brand: { name: string } };
  store: { name: string; city: string; state: string } | null;
  photos: PreviewPhoto[];
  likes: unknown[];
  user: { role: string; affiliateStatus: string };
};

export function PortalReviewsTable({ reviews }: { reviews: PortalReview[] }) {
  return (
    <section>
      <p className="text-[11px] uppercase tracking-[0.12em] text-gold">Work</p>
      <h2 className="font-display text-3xl mt-2">Your reviews</h2>
      {reviews.length === 0 ? (
        <div className="mt-4 border border-line bg-panel px-6 py-8">
          <p className="text-cream">You have not posted a review yet.</p>
          <p className="mt-2 text-sm text-muted">
            After you buy,{" "}
            <Link href="/portal/submit" className="text-gold hover:text-gold-bright">
              submit a photo review
            </Link>
            .
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-6 space-y-3 md:hidden">
            {reviews.map((review) => (
              <ReviewCardRow key={review.id} review={review} />
            ))}
          </ul>
          <div className="mt-6 hidden md:block overflow-x-auto border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-panel-2 text-[11px] uppercase tracking-[0.16em] text-gold">
                <tr>
                  <th className="px-4 py-3 font-medium">Preview</th>
                  <th className="px-4 py-3 font-medium">Strain</th>
                  <th className="px-4 py-3 font-medium">Store</th>
                  <th className="px-4 py-3 font-medium">Verdict</th>
                  <th className="px-4 py-3 font-medium">Photos</th>
                  <th className="px-4 py-3 font-medium">Likes</th>
                  <th className="px-4 py-3 font-medium">Reviewer rating</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-panel">
                {reviews.map((review) => {
                  const trusted = isTrustedReview(review.status, review.user);
                  return (
                    <tr key={review.id}>
                      <td className="px-4 py-3">
                        <div className="w-40">
                          <ReviewPreviewThumb
                            photo={review.photos[0] ?? null}
                            sizes="5rem"
                            className="h-16 w-16 rounded-[10px]"
                          />
                          <ReviewTeaser notes={review.notes} className="mt-2" />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/product/${review.product.slug}`}
                          className="text-cream hover:text-gold-bright"
                        >
                          {review.product.strain}
                        </Link>
                        <p className="text-xs text-muted mt-0.5">
                          {review.product.brand.name}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {review.store ? `${review.store.name}, ${review.store.city}` : ""}
                      </td>
                      <td
                        className={`px-4 py-3 tracking-[0.14em] uppercase text-xs ${
                          review.verdict === "BUY" ? "text-buy" : "text-dont"
                        }`}
                      >
                        {verdictLabel(review.verdict)}
                      </td>
                      <td className="px-4 py-3 text-muted">{review.photos.length}</td>
                      <td className="px-4 py-3 text-muted">
                        {trusted ? review.likes.length : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <ReviewerRatingControl
                          reviewId={review.id}
                          initialHalves={review.rating}
                        />
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {reviewDeskStatus(review.status, review.user)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function ReviewCardRow({ review }: { review: PortalReview }) {
  const trusted = isTrustedReview(review.status, review.user);
  return (
    <li className="border border-line bg-panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <ReviewPreviewThumb
            photo={review.photos[0] ?? null}
            sizes="4.5rem"
            className="h-16 w-16 shrink-0 rounded-[10px]"
          />
          <div className="min-w-0">
          <Link
            href={`/product/${review.product.slug}`}
            className="font-display text-xl text-cream hover:text-gold-bright"
          >
            {review.product.strain}
          </Link>
          <p className="text-xs text-muted mt-1">
            {review.product.brand.name} · {review.store ? `${review.store.name}, ${review.store.city}` : ""}
          </p>
          </div>
        </div>
        <span
          className={`text-xs tracking-[0.14em] uppercase ${
            review.verdict === "BUY" ? "text-buy" : "text-dont"
          }`}
        >
          {verdictLabel(review.verdict)}
        </span>
      </div>
      <ReviewTeaser notes={review.notes} className="mt-3" />
      <p className="mt-2 text-sm text-muted">
        {review.photos.length} {plural(review.photos.length, "photo")} ·{" "}
        {trusted ? `${review.likes.length} ${plural(review.likes.length, "like")}` : "likes not counted"}{" "}
        · {review.rating != null ? formatReviewerRating(review.rating) : "no reviewer rating"}{" "}
        · {reviewDeskStatus(review.status, review.user)}
      </p>
      <div className="mt-3">
        <ReviewerRatingControl reviewId={review.id} initialHalves={review.rating} />
      </div>
    </li>
  );
}
