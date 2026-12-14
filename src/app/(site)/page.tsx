import Link from "next/link";
import { AffiliateTiers } from "@/components/AffiliateTiers";
import { HomeFeaturedReviews } from "@/components/HomeFeaturedReviews";
import { HomeReviewTeasers } from "@/components/HomeReviewTeasers";
import { HOMEPAGE_FEATURED_SLUGS } from "@/lib/homepage-featured.config";
import { getFeaturedReviewCards, getHomepageReviewCards, HOMEPAGE_REVIEW_LIMIT } from "@/lib/homepage-reviews";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, cards, featured] = await Promise.all([
    getSession(),
    // The three featured reviews are shown in the Affiliate Program box, so they are left out here.
    getHomepageReviewCards(HOMEPAGE_REVIEW_LIMIT, HOMEPAGE_FEATURED_SLUGS),
    getFeaturedReviewCards(),
  ]);
  const signedIn = Boolean(session?.user?.id);

  return (
    <div className="home-vault">
      {/* Full-bleed vault photo behind the whole homepage. Decorative only. */}
      <div className="home-vault-bg" aria-hidden="true" />

      <div className="relative z-10">
        <section className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-start lg:gap-14">
              <div>
                <h1 className="font-display text-5xl sm:text-6xl max-w-3xl leading-[1.05] text-cream">
                  Third party peer reviews
                </h1>
                <p className="mt-6 max-w-2xl text-lg text-cream/85 leading-relaxed">
                  Green Vault publishes independent, third-party reviews of medical and
                  recreational cannabis products, purely for quality control. In New Jersey you
                  usually can&apos;t see the product before you buy it, so our goal is for every
                  product on the market to eventually be reviewed.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href="/affiliate"
                    className="border border-gold bg-gold text-ink px-6 py-3 text-base tracking-[0.08em] uppercase hover:bg-gold-bright hover:border-gold-bright"
                  >
                    Become an affiliate — Sign up
                  </Link>
                  <Link
                    href="/reviews"
                    className="border border-line bg-panel px-6 py-3 text-base tracking-[0.08em] uppercase text-cream hover:border-gold"
                  >
                    Browse The Vault
                  </Link>
                </div>
                <div className="mt-10 max-w-3xl border border-line p-5 bg-panel">
                  <h2 className="font-display text-2xl text-gold-bright">Affiliate Program</h2>
                  <p className="mt-2 text-muted">Become an affiliate. Sign up here.</p>
                  <AffiliateTiers compact />
                  <HomeFeaturedReviews cards={featured} signedIn={signedIn} />
                  <Link
                    href="/affiliate"
                    className="mt-4 inline-block border border-gold bg-gold text-ink px-5 py-2.5 text-sm tracking-[0.12em] uppercase"
                  >
                    Sign up as an affiliate
                  </Link>
                </div>
              </div>

              {cards.length ? (
                <div className="home-review-column">
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-2xl text-cream">From The Vault</h2>
                    <Link href="/reviews" className="text-sm text-gold hover:text-gold-bright">
                      See all of The Vault
                    </Link>
                  </div>
                  <HomeReviewTeasers cards={cards} signedIn={signedIn} />
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
