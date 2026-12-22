"use client";

import { useEffect, useRef, useState } from "react";
import { mergeSelectedPhotoFiles } from "@/lib/review-photos";

export function ReviewPhotoPicker({
  files,
  onChange,
  maxCount,
  disabled,
  onError,
  hint,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  maxCount: number;
  disabled?: boolean;
  onError?: (error: string) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<{ key: string; url: string; name: string }[]>([]);

  useEffect(() => {
    const next = files.map((file, index) => ({
      key: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));
    setPreviews(next);
    return () => {
      for (const preview of next) URL.revokeObjectURL(preview.url);
    };
  }, [files]);

  function onSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (!incoming.length) return;
    const merged = mergeSelectedPhotoFiles(files, incoming, Math.max(0, maxCount));
    onChange(merged.files);
    onError?.(merged.error ?? "");
  }

  const atLimit = files.length >= maxCount;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled || atLimit || maxCount <= 0}
        onChange={onSelect}
        className="mt-1 w-full bg-panel border border-line px-3 py-3 file:mr-4 file:border-0 file:bg-gold file:text-ink file:px-3 file:py-1.5 file:text-xs file:uppercase file:tracking-widest"
      />
      {hint ? <span className="block mt-1 text-xs text-muted">{hint}</span> : null}
      {files.length ? (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted">
              {files.length} selected photo{files.length === 1 ? "" : "s"}
            </p>
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange([]);
                onError?.("");
              }}
              className="text-xs uppercase tracking-widest text-gold underline disabled:opacity-60"
            >
              Clear all
            </button>
          </div>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {previews.map((preview, index) => (
              <li key={preview.key} className="border border-line bg-panel p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview.url} alt={preview.name} className="max-h-40 w-auto mb-3" />
                <p className="text-xs text-muted mb-2 truncate">{preview.name}</p>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(files.filter((_, fileIndex) => fileIndex !== index));
                    onError?.("");
                  }}
                  className="border border-line px-3 py-1.5 text-sm hover:border-gold disabled:opacity-60"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
