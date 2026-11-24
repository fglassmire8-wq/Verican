import Link from "next/link";
import { ReviewPreviewThumb, ReviewTeaser } from "@/components/ReviewPreviewMedia";
import { categoryLabel } from "@/lib/categories";
import type { PreviewPhoto } from "@/lib/review-preview";

export function ReviewThumbCard({
  number,
  slug,
  strain,
  brand,
  category,
  photo,
  fallbackPhoto,
  notes,
  priority = false,
}: {
  number: number;
  slug: string;
  strain: string;
  brand: string;
  category: string;
  photo?: PreviewPhoto | null;
  fallbackPhoto?: PreviewPhoto | null;
  notes?: string | null;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/product/${slug}`}
      className="review-preview-card group flex gap-3 overflow-hidden rounded-[14px] border border-line bg-panel p-2 hover:border-gold/50 sm:flex-col sm:p-0"
      aria-label={`${strain} by ${brand}`}
    >
      <div className="relative w-28 shrink-0 sm:w-full">
        <ReviewPreviewThumb
          photo={photo}
          fallbackPhoto={fallbackPhoto}
          priority={priority}
          sizes="(max-width: 639px) 7rem, (max-width: 1023px) 50vw, 33vw"
          className="aspect-square rounded-[10px] sm:rounded-none sm:rounded-t-[14px]"
        />
        <span className="absolute left-1.5 top-1.5 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold tabular-nums leading-none text-ink">
          {number}
        </span>
        <span className="absolute right-1.5 top-1.5 z-10 max-w-[calc(100%-1.75rem)] truncate rounded bg-black/45 px-1 py-px text-[9px] font-medium uppercase tracking-wide text-white">
          {categoryLabel(category)}
        </span>
      </div>
      <div className="min-w-0 flex-1 py-0.5 pr-1 sm:px-3 sm:pb-3 sm:pt-2">
        <p className="truncate font-display text-lg leading-tight text-cream group-hover:text-gold-bright">
          {strain}
        </p>
        <p className="mt-0.5 truncate text-[11px] uppercase tracking-[0.08em] text-muted">{brand}</p>
        <ReviewTeaser notes={notes} className="mt-1.5" />
      </div>
    </Link>
  );
}
