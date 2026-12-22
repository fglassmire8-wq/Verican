"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReviewPhotoPicker } from "@/components/ReviewPhotoPicker";
import { MAX_REVIEW_PHOTOS, remainingReviewPhotoSlots } from "@/lib/review-photos";

export function ReviewPhotoUploader({
  reviewId,
  photos,
}: {
  reviewId: string;
  photos: { id: string; path: string; alt: string }[];
}) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const remaining = remainingReviewPhotoSlots(photos.length);

  async function onUpload() {
    if (!files.length) {
      setError("Choose at least one photo.");
      return;
    }
    setPending(true);
    setError("");
    const data = new FormData();
    for (const file of files) data.append("photos", file);
    const res = await fetch(`/api/reviews/${reviewId}/photos`, { method: "POST", body: data });
    const json = (await res.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!res.ok) {
      setError(json?.error || "Upload failed.");
      return;
    }
    setFiles([]);
    router.refresh();
  }

  return (
    <section className="mt-8 border border-line bg-panel-2 p-4 rounded-[14px]">
      <p className="text-[11px] uppercase tracking-[0.12em] text-gold">Photos</p>
      <h2 className="font-display text-2xl mt-1">Add photos</h2>
      <p className="mt-1 text-sm text-muted">
        Attach more JPEG, PNG, or WebP photos to this review. Up to {MAX_REVIEW_PHOTOS} photos
        total, 10MB each.
      </p>
      {error ? <p className="mt-3 text-sm text-dont">{error}</p> : null}

      {photos.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No photos yet.</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {photos.map((photo, index) => (
            <li key={photo.id} className="border border-line bg-panel p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.path} alt={photo.alt} className="max-h-40 w-auto mb-3" />
              <p className="text-xs text-muted">
                {index === 0 ? "Cover" : `Photo ${index + 1}`} · {photo.alt}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <p className="text-[11px] uppercase tracking-[0.12em] text-gold">Choose photos</p>
        <ReviewPhotoPicker
          files={files}
          onChange={setFiles}
          maxCount={remaining}
          disabled={pending}
          onError={setError}
          hint={
            remaining
              ? `${remaining} slot${remaining === 1 ? "" : "s"} left on this review.`
              : `This review already has ${MAX_REVIEW_PHOTOS} photos.`
          }
        />
        <button
          type="button"
          disabled={pending || remaining === 0}
          onClick={onUpload}
          className="mt-3 border border-gold bg-gold text-ink px-4 py-2 text-sm disabled:opacity-60"
        >
          {pending ? "Uploading…" : "Add photos"}
        </button>
      </div>
    </section>
  );
}
