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
      className="review-preview-card group flex gap-3 overflow-hidden rounded-[18px] border border-white/10 bg-panel/80 p-2 hover:border-gold/60 sm:flex-col sm:p-0"
      aria-label={`${strain} by ${brand}`}
    >
      <div className="relative w-28 shrink-0 sm:w-full">
        <ReviewPreviewThumb
          photo={photo}
          fallbackPhoto={fallbackPhoto}
          priority={priority}
          sizes="(max-width: 639px) 7rem, (max-width: 1023px) 50vw, 33vw"
          className="aspect-square rounded-[12px] sm:rounded-none sm:rounded-t-[15px]"
        />
        <span className="absolute left-1.5 top-1.5 z-10 flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold tabular-nums leading-none text-ink">
          {number}
        </span>
        <span className="absolute right-1.5 top-1.5 z-10 max-w-[calc(100%-1.75rem)] truncate rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cream backdrop-blur-sm">
          {categoryLabel(category)}
        </span>
      </div>
      <div className="min-w-0 flex-1 py-0.5 pr-1 sm:px-3 sm:pb-3 sm:pt-2">
        <p className="truncate font-display text-[1.05rem] font-bold leading-tight text-cream group-hover:text-gold-bright">
          {strain}
        </p>
        <p className="mt-0.5 truncate text-[11px] uppercase tracking-[0.08em] text-muted">{brand}</p>
        <ReviewTeaser notes={notes} className="mt-1.5" />
      </div>
    </Link>
  );
}
