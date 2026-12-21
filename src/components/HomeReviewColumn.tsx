"use client";

import Link from "next/link";
import { HomeReviewTeasers } from "@/components/HomeReviewTeasers";
import { useHomeReviews } from "@/components/HomeReviewsProvider";

/**
 * "From The Vault" column. Products currently in the featured trio are left
 * out so the same review is not shown twice on the homepage.
 */
export function HomeReviewColumn() {
  const { teasersVisible, signedIn } = useHomeReviews();
  if (!teasersVisible.length) return null;

  return (
    <div className="home-review-column home-teaser-block">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-xl text-cream">From The Vault</h3>
        <Link href="/reviews" className="text-sm text-gold hover:text-gold-bright">
          See all of The Vault
        </Link>
      </div>
      <HomeReviewTeasers cards={teasersVisible} signedIn={signedIn} />
    </div>
  );
}
