"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  FEATURED_ROTATE_MS,
  excludeVisibleFeatured,
  featuredVisibleWindow,
  nextFeaturedOffset,
  shouldRotateFeatured,
  shuffleCards,
} from "@/lib/homepage-featured";
import type { FeaturedReviewCard, HomepageReviewCard } from "@/lib/homepage-reviews";

type HomeReviewsContextValue = {
  featuredVisible: FeaturedReviewCard[];
  teasersVisible: HomepageReviewCard[];
  signedIn: boolean;
  setFeaturedPaused: (paused: boolean) => void;
};

const HomeReviewsContext = createContext<HomeReviewsContextValue | null>(null);

export function useHomeReviews(): HomeReviewsContextValue {
  const value = useContext(HomeReviewsContext);
  if (!value) {
    throw new Error("useHomeReviews must be used within HomeReviewsProvider");
  }
  return value;
}

/**
 * Homepage featured + teaser coordination.
 *
 * Server render uses the newest-first pool so HTML matches the first client
 * paint. After hydration the featured pool is shuffled, then rotates. Teasers
 * always leave out the products currently shown in the featured trio.
 */
export function HomeReviewsProvider({
  featuredPool,
  teaserPool,
  signedIn,
  children,
}: {
  featuredPool: FeaturedReviewCard[];
  teaserPool: HomepageReviewCard[];
  signedIn: boolean;
  children: ReactNode;
}) {
  const poolKey = featuredPool.map((card) => card.id).join(",");
  const [ordered, setOrdered] = useState(featuredPool);
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setOrdered(shuffleCards(featuredPool));
    setOffset(0);
    // poolKey stands in for the featured review identities from the server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poolKey]);

  useEffect(() => {
    if (!shouldRotateFeatured(ordered.length) || paused) return;
    const timer = window.setInterval(() => {
      setOffset((current) => nextFeaturedOffset(current, ordered.length));
    }, FEATURED_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [ordered.length, paused]);

  const featuredVisible = useMemo(
    () => featuredVisibleWindow(ordered, offset),
    [ordered, offset],
  );
  const teasersVisible = useMemo(
    () => excludeVisibleFeatured(teaserPool, featuredVisible),
    [teaserPool, featuredVisible],
  );

  const value = useMemo(
    () => ({
      featuredVisible,
      teasersVisible,
      signedIn,
      setFeaturedPaused: setPaused,
    }),
    [featuredVisible, teasersVisible, signedIn],
  );

  return <HomeReviewsContext.Provider value={value}>{children}</HomeReviewsContext.Provider>;
}
