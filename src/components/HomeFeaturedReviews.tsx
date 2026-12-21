"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CatalogImage } from "@/components/CatalogImage";
import { useHomeReviews } from "@/components/HomeReviewsProvider";
import { StarRating } from "@/components/StarRating";
import type { FeaturedReviewCard } from "@/lib/homepage-reviews";

/**
 * Featured written reviews on the homepage.
 *
 * The visible trio is chosen from approved written reviews, shuffled after
 * hydration, and rotated while the visitor is on the page. Hover or focus
 * inside this section pauses rotation. Signed-in visitors follow a card to
 * /product/<slug>. Signed-out visitors get the same friendly sign-up prompt as
 * the "From The Vault" cards. Fields that a review does not have are left out.
 */
export function HomeFeaturedReviews({ hideLabel = false }: { hideLabel?: boolean }) {
  const { featuredVisible: cards, signedIn, setFeaturedPaused } = useHomeReviews();
  const [openId, setOpenId] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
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

  useEffect(() => {
    if (openId && !cards.some((card) => card.id === openId)) setOpenId(null);
  }, [cards, openId]);

  useEffect(() => {
    setFeaturedPaused(hovered || focused || Boolean(openId));
    return () => setFeaturedPaused(false);
  }, [hovered, focused, openId, setFeaturedPaused]);

  if (!cards.length) return null;

  return (
    <div
      ref={rootRef}
      className="home-featured"
      aria-label="Featured reviews"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setFocused(false);
        }
      }}
    >
      {hideLabel ? null : <p className="home-featured-label">Featured reviews</p>}
      <div className="home-featured-grid">
        {cards.map((card) => (
          <FeaturedCard
            key={card.id}
            card={card}
            signedIn={signedIn}
            open={openId === card.id}
            onOpen={() => setOpenId(card.id)}
            onClose={() => setOpenId(null)}
          />
        ))}
      </div>
    </div>
  );
}

function FeaturedCard({
  card,
  signedIn,
  open,
  onOpen,
  onClose,
}: {
  card: FeaturedReviewCard;
  signedIn: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const href = `/product/${card.slug}`;
  const promptId = `home-featured-prompt-${card.id}`;

  const body = (
    <>
      <div className="gv-media home-featured-thumb">
        {card.photo ? (
          <CatalogImage
            src={card.photo.path}
            alt={card.photo.alt}
            fill
            className="object-cover"
            sizes="(max-width: 639px) 100vw, 14rem"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-xs text-muted">
            No photo yet
          </span>
        )}
      </div>
      <div className="min-w-0 p-3">
        <p className="font-display text-[1.05rem] font-bold leading-snug text-cream">{card.productName}</p>
        {card.brand ? (
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-muted">{card.brand}</p>
        ) : null}
        {card.ratingStars != null ? (
          <div className="mt-1.5">
            <StarRating
              value={card.ratingStars}
              size={15}
              idPrefix={`featured-${card.id}`}
              label={`${card.ratingStars.toFixed(1)} / 5`}
            />
          </div>
        ) : null}
        {card.text ? (
          <p className="mt-2 whitespace-pre-line text-sm leading-snug text-cream/85">{card.text}</p>
        ) : null}
        {card.dispensary ? (
          <p className="mt-2 text-xs text-muted">
            <span className="uppercase tracking-widest text-[10px] text-gold">Bought</span> {card.dispensary}
          </p>
        ) : null}
        {card.batchId ? (
          <p className="mt-1 text-xs text-muted">
            <span className="uppercase tracking-widest text-[10px] text-gold">Batch ID</span> {card.batchId}
          </p>
        ) : null}
      </div>
    </>
  );

  const cardClass = "home-featured-card group block w-full text-left";

  return (
    <div className="relative home-featured-item">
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
      {card.coaUrl ? (
        <p className="home-featured-coa">
          <a href={card.coaUrl} target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-bright underline">
            View C.O.A.{card.coaFileName ? ` (${card.coaFileName})` : ""}
          </a>
        </p>
      ) : null}

      {!signedIn && open ? (
        <div
          id={promptId}
          role="dialog"
          aria-label="Sign up to see all the reviews"
          className="home-review-prompt absolute left-2 right-2 top-full z-30 -mt-2 rounded-2xl border border-line bg-panel p-4 shadow-2xl sm:left-2 sm:right-auto sm:w-[19rem]"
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
