import { CatalogImage } from "@/components/CatalogImage";
import type { PreviewPhoto } from "@/lib/review-preview";
import { previewPhotoForReview, reviewTextTeaser } from "@/lib/review-preview";

export function ReviewPreviewThumb({
  photo,
  fallbackPhoto,
  priority = false,
  sizes,
  className = "",
}: {
  photo?: PreviewPhoto | null;
  fallbackPhoto?: PreviewPhoto | null;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  const src = previewPhotoForReview(photo, fallbackPhoto);
  return (
    <div className={`relative overflow-hidden bg-panel-2 ${className}`}>
      {src ? (
        <CatalogImage
          src={src.path}
          alt={src.alt}
          fill
          priority={priority}
          className="object-cover"
          sizes={sizes}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-xs text-muted">
          No photo yet
        </span>
      )}
    </div>
  );
}

export function ReviewTeaser({
  notes,
  className = "",
}: {
  notes?: string | null;
  className?: string;
}) {
  const teaser = reviewTextTeaser(notes);
  if (teaser) {
    return <p className={`text-sm leading-snug text-cream/85 ${className}`}>{teaser}</p>;
  }
  return <p className={`text-xs text-muted ${className}`}>Photos only</p>;
}
