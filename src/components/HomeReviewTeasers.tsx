"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CatalogImage } from "@/components/CatalogImage";
import { StarRating } from "@/components/StarRating";
import type { HomepageReviewCard } from "@/lib/homepage-reviews";

/**
 * Homepage review teaser cards.
 *
 * Signed-in visitors follow the card straight to /product/<slug>.
 * Signed-out visitors see the same preview, and a click opens a small,
 * friendly prompt inviting them to sign up. Nothing else on the site is gated.
 */
export function HomeReviewTeasers({
  cards,
  signedIn,
}: {
  cards: HomepageReviewCard[];
  signedIn: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openId) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  if (!cards.length) return null;

  return (
    <div ref={rootRef} className="home-review-grid">
      {cards.map((card) => (
        <TeaserCard
          key={card.id}
          card={card}
          signedIn={signedIn}
          open={openId === card.id}
          onOpen={() => setOpenId(card.id)}
          onClose={() => setOpenId(null)}
        />
      ))}
    </div>
  );
}

function TeaserCard({
  card,
  signedIn,
  open,
  onOpen,
  onClose,
}: {
  card: HomepageReviewCard;
  signedIn: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const href = `/product/${card.slug}`;
  const promptId = `home-review-prompt-${card.id}`;

  const body = (
    <>
      <div className="gv-media home-review-thumb">
        {card.photo ? (
          <CatalogImage
            src={card.photo.path}
            alt={card.photo.alt}
            fill
            className="object-cover"
            sizes="(max-width: 639px) 6rem, 7.5rem"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-xs text-muted">
            No photo yet
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[1.05rem] font-bold leading-snug text-cream home-review-title">
          {card.productName}
        </p>
        {card.brand ? (
          <p className="mt-0.5 truncate text-[11px] uppercase tracking-[0.08em] text-muted">{card.brand}</p>
        ) : null}
        {card.ratingStars != null ? (
          <div className="mt-1.5">
            <StarRating
              value={card.ratingStars}
              size={15}
              idPrefix={`home-${card.id}`}
              label={`${card.ratingStars.toFixed(1)} / 5`}
            />
          </div>
        ) : null}
        <p className="mt-2 text-sm leading-snug text-cream/85 home-review-excerpt">{card.excerpt}</p>
        {card.dispensary ? (
          <p className="mt-2 text-xs text-muted">
            <span className="uppercase tracking-widest text-[10px] text-gold">Bought</span>{" "}
            {card.dispensary}
          </p>
        ) : null}
      </div>
    </>
  );

  const cardClass =
    "home-review-card group flex w-full gap-3 rounded-[16px] border border-white/10 bg-panel/80 p-3 text-left sm:gap-4 sm:p-4";

  return (
    <div className="relative">
      {signedIn ? (
        <Link href={href} className={cardClass} aria-label={`${card.productName} review`}>
          {body}
        </Link>
      ) : (
        <button
          type="button"
          className={cardClass}
          aria-label={`${card.productName} review preview`}
          aria-expanded={open}
          aria-controls={promptId}
          onClick={() => (open ? onClose() : onOpen())}
        >
          {body}
        </button>
      )}

      {!signedIn && open ? (
        <div
          id={promptId}
          role="dialog"
          aria-label="Sign up to see all the reviews"
          className="home-review-prompt absolute left-3 right-3 top-full z-30 -mt-2 rounded-2xl border border-line bg-panel p-4 shadow-2xl sm:left-6 sm:right-auto sm:w-[22rem]"
        >
          <p className="font-display text-base font-bold text-cream">Sign up to see all the reviews</p>
          <p className="mt-1 text-sm leading-snug text-muted">
            Create a free account or sign in to read the full review and photos.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(href)}`}
              className="border border-gold bg-gold text-ink px-4 py-2 text-sm"
            >
              Sign up or sign in
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line px-4 py-2 text-sm text-cream hover:border-gold"
            >
              Keep browsing
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">
            New here?{" "}
            <Link href="/affiliate" className="text-gold hover:text-gold-bright underline">
              Join Green Vault
            </Link>
          </p>
        </div>
      ) : null}
    </div>
  );
}
