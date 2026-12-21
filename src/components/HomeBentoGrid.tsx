import Link from "next/link";
import { CatalogImage } from "@/components/CatalogImage";
import type { HomepageCoverPhoto, HomepageVaultStats } from "@/lib/homepage-stats";

function ArrowBadge({ tone }: { tone: "green" | "cyan" | "pink" | "purple" }) {
  return (
    <span className={`home-bento-arrow home-bento-arrow-${tone}`} aria-hidden="true">
      ›
    </span>
  );
}

function PhotoOrbs({ photos, fallbackAlt }: { photos: HomepageCoverPhoto[]; fallbackAlt: string }) {
  const shown = photos.slice(0, 3);
  if (!shown.length) {
    return (
      <div className="home-bento-orbs" aria-hidden="true">
        <span className="home-bento-orb home-bento-orb-vault" />
      </div>
    );
  }
  return (
    <div className="home-bento-orbs" aria-hidden="true">
      {shown.map((photo, index) => (
        <span key={photo.path} className={`home-bento-orb home-bento-orb-${index + 1}`}>
          <CatalogImage src={photo.path} alt={photo.alt || fallbackAlt} fill className="object-cover" sizes="7rem" />
        </span>
      ))}
    </div>
  );
}

export function HomeBentoGrid({
  stats,
  signedIn,
}: {
  stats: HomepageVaultStats;
  signedIn: boolean;
}) {
  const photos = stats.photos;
  const vaultPhotos = photos.slice(0, 3);
  const reviewPhoto = photos[1] ?? photos[0] ?? null;
  const portalHref = signedIn ? "/portal" : "/affiliate";
  const stateBits = [
    stats.njReviews > 0 ? `${stats.njReviews} New Jersey` : null,
    stats.paReviews > 0 ? `${stats.paReviews} Pennsylvania` : null,
  ].filter(Boolean);

  return (
    <div className="home-bento-grid">
      <Link href="/reviews" className="home-bento-card home-bento-green">
        <ArrowBadge tone="green" />
        <PhotoOrbs photos={vaultPhotos} fallbackAlt="Review photo from The Vault" />
        <h2 className="home-bento-title">The Vault</h2>
        <p className="home-bento-copy">Browse verified product reviews and real package photos.</p>
      </Link>

      <Link href="/reviews" className="home-bento-card home-bento-cyan">
        <ArrowBadge tone="cyan" />
        <div className="home-bento-radar" aria-hidden="true">
          <span className="home-bento-radar-ring" />
          <span className="home-bento-radar-ring home-bento-radar-ring-2" />
          <span className="home-bento-radar-ring home-bento-radar-ring-3" />
          <span className="home-bento-radar-sweep" />
          <span className="home-bento-radar-nj">NJ</span>
          <span className="home-bento-radar-pa">PA</span>
        </div>
        <h2 className="home-bento-title">Browse by State</h2>
        <p className="home-bento-copy">
          {stateBits.length
            ? `${stateBits.join(" · ")}. Filter by package label and category.`
            : "Filter reviews by NJ and PA package labels and category."}
        </p>
      </Link>

      <Link href="/portal/submit" className="home-bento-card home-bento-pink">
        <ArrowBadge tone="pink" />
        <div className="home-bento-shot">
          {reviewPhoto ? (
            <CatalogImage
              src={reviewPhoto.path}
              alt={reviewPhoto.alt}
              fill
              className="object-cover"
              sizes="(max-width: 767px) 90vw, 18rem"
            />
          ) : (
            <span className="home-bento-shot-fallback" aria-hidden="true" />
          )}
        </div>
        <h2 className="home-bento-title">Add a Review</h2>
        <p className="home-bento-copy">Post real photos and honest notes from what you bought.</p>
      </Link>

      <Link href={portalHref} className="home-bento-card home-bento-purple">
        <ArrowBadge tone="purple" />
        <div className="home-bento-orbs" aria-hidden="true">
          <span className="home-bento-orb home-bento-orb-1 home-bento-orb-vault" />
          <span className="home-bento-orb home-bento-orb-2 home-bento-orb-interior" />
        </div>
        <h2 className="home-bento-title">My Portal</h2>
        <p className="home-bento-copy">Manage your reviews, account, and verified comments.</p>
      </Link>
    </div>
  );
}
