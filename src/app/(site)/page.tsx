import Link from "next/link";
import { GreenVaultWordmark } from "@/components/GreenVaultWordmark";
import { HomeBentoGrid } from "@/components/HomeBentoGrid";
import { HomeFeaturedReviews } from "@/components/HomeFeaturedReviews";
import { HomeReviewTeasers } from "@/components/HomeReviewTeasers";
import { HOMEPAGE_FEATURED_SLUGS } from "@/lib/homepage-featured.config";
import { getFeaturedReviewCards, getHomepageReviewCards, HOMEPAGE_REVIEW_LIMIT } from "@/lib/homepage-reviews";
import { getHomepageVaultStats } from "@/lib/homepage-stats";
import { vaultStatusLabel } from "@/lib/homepage-status";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, cards, featured, stats] = await Promise.all([
    getSession(),
    // Featured reviews sit in the showcase, so they are left out of the teaser row.
    getHomepageReviewCards(HOMEPAGE_REVIEW_LIMIT, HOMEPAGE_FEATURED_SLUGS),
    getFeaturedReviewCards(),
    getHomepageVaultStats(),
  ]);
  const signedIn = Boolean(session?.user?.id);
  const portalHref = signedIn ? "/portal" : "/login";
  const portalCta = signedIn ? "Open portal" : "Sign in";

  return (
    <div className="home-vault">
      {/* Full-bleed vault photo behind the whole homepage. Decorative only. */}
      <div className="home-vault-bg" aria-hidden="true" />

      <div className="relative z-10">
        <section className="home-hero">
          <div className="home-hero-inner">
            <h1 className="sr-only">Green Vault independent cannabis reviews</h1>
            <Link href="/" className="home-hero-mark" aria-label="Green Vault home">
              <GreenVaultWordmark size="hero" />
            </Link>
            <p className="home-hero-kicker">Flower · Vapes · Edibles · Reviews</p>
            <p className="home-status-pill">
              <span className="home-status-dot" aria-hidden="true" />
              {vaultStatusLabel(stats)}
            </p>
          </div>
        </section>

        <section className="home-stage">
          <HomeBentoGrid stats={stats} signedIn={signedIn} />

          <div className="home-member-bar">
            <div className="home-member-copy">
              <p className="home-member-kicker">My Green Vault</p>
              <p className="home-member-line">
                {signedIn
                  ? "Open your portal to manage reviews, your account, and comments."
                  : "Sign in or join to manage your reviews, account, and comments."}
              </p>
            </div>
            <Link href={portalHref} className="home-member-cta">
              {portalCta}
            </Link>
          </div>

          <div className="home-bottom-grid">
            <section className="home-featured-panel" aria-labelledby="home-featured-heading">
              <div className="home-panel-head">
                <h2 id="home-featured-heading">Featured Reviews</h2>
                <Link href="/reviews">See all of The Vault</Link>
              </div>
              {featured.length ? (
                <HomeFeaturedReviews cards={featured} signedIn={signedIn} hideLabel />
              ) : (
                <p className="home-empty-note">Featured reviews appear here once those products have an approved review.</p>
              )}
              {cards.length ? (
                <div className="home-teaser-block">
                  <h3>From The Vault</h3>
                  <HomeReviewTeasers cards={cards} signedIn={signedIn} />
                </div>
              ) : null}
            </section>

            <aside className="home-about-panel" aria-labelledby="home-about-heading">
              <h2 id="home-about-heading">Independent Reviews.</h2>
              <p>
                Green Vault publishes independent 21+ cannabis reviews with real photos and honest
                notes from New Jersey and Pennsylvania. This is not a store. There is no cart.
              </p>
              <p>
                Check a photo and a review before you buy a sealed package at a dispensary.
              </p>
              <div className="home-about-actions">
                <Link href="/reviews" className="home-pill-btn">
                  The Vault
                </Link>
                <Link href="/portal/submit" className="home-pill-btn">
                  Add a Review
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
