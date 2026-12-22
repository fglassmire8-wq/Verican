import Link from "next/link";
import { GreenVaultWordmark } from "@/components/GreenVaultWordmark";
import { HomeBentoGrid } from "@/components/HomeBentoGrid";
import { HomeFeaturedReviews } from "@/components/HomeFeaturedReviews";
import { HomeReviewColumn } from "@/components/HomeReviewColumn";
import { HomeReviewsProvider } from "@/components/HomeReviewsProvider";
import { getHomepageWrittenReviewPools } from "@/lib/homepage-reviews";
import { getHomepageVaultStats } from "@/lib/homepage-stats";
import { vaultStatusLabel } from "@/lib/homepage-status";
import { canonicalAlternates } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = {
  alternates: canonicalAlternates("/"),
};

export default async function HomePage() {
  const [session, pools, stats] = await Promise.all([
    getSession(),
    getHomepageWrittenReviewPools(),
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

          <HomeReviewsProvider
            featuredPool={pools.featured}
            teaserPool={pools.teasers}
            signedIn={signedIn}
          >
            <div className="home-bottom-grid">
              <section className="home-featured-panel" aria-labelledby="home-featured-heading">
                <div className="home-panel-head">
                  <h2 id="home-featured-heading">Featured Reviews</h2>
                  <Link href="/reviews">See all of The Vault</Link>
                </div>
                {pools.featured.length ? (
                  <HomeFeaturedReviews hideLabel />
                ) : (
                  <p className="home-empty-note">
                    Featured reviews appear here once an approved written review is in The Vault.
                  </p>
                )}
                <HomeReviewColumn />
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
          </HomeReviewsProvider>
        </section>
      </div>
    </div>
  );
}
