"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { COA_ACCEPT, COA_EXPLAINER } from "@/lib/coa-shared";

export function ReviewCoaEditor({
  reviewId,
  coaUrl,
  coaFileName,
}: {
  reviewId: string;
  coaUrl: string | null;
  coaFileName: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");

  async function upload() {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a C.O.A. file.");
      return;
    }
    setPending(true);
    setError("");
    setMessage("");
    const data = new FormData();
    data.set("coa", file);
    const res = await fetch(`/api/admin/reviews/${reviewId}/coa`, { method: "POST", body: data });
    const json = (await res.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!res.ok) {
      setError(json?.error || "Upload failed.");
      return;
    }
    if (inputRef.current) inputRef.current.value = "";
    setFileName("");
    setMessage("C.O.A. saved.");
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Remove the C.O.A. from this review?")) return;
    setPending(true);
    setError("");
    setMessage("");
    const res = await fetch(`/api/admin/reviews/${reviewId}/coa`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    const json = (await res.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!res.ok) {
      setError(json?.error || "Remove failed.");
      return;
    }
    setMessage("C.O.A. removed.");
    router.refresh();
  }

  return (
    <div className="block text-sm">
      <span className="text-[11px] uppercase tracking-[0.16em] text-gold">C.O.A. (optional)</span>
      {coaUrl ? (
        <p className="mt-1">
          <a href={coaUrl} target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-bright underline">
            View C.O.A.{coaFileName ? ` (${coaFileName})` : ""}
          </a>
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="ml-4 text-xs uppercase tracking-widest text-dont underline disabled:opacity-60"
          >
            Remove
          </button>
        </p>
      ) : (
        <p className="mt-1 text-xs text-muted">No C.O.A. attached.</p>
      )}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const files = event.dataTransfer?.files;
          if (files && files.length && inputRef.current) {
            const transfer = new DataTransfer();
            transfer.items.add(files[0]);
            inputRef.current.files = transfer.files;
            setFileName(files[0].name);
          }
        }}
        className={`mt-2 border border-dashed px-3 py-3 ${dragging ? "border-gold bg-panel-2" : "border-line bg-panel"}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={COA_ACCEPT}
          aria-label="C.O.A. file"
          onChange={(event) => setFileName(event.currentTarget.files?.[0]?.name ?? "")}
          className="w-full file:mr-4 file:border-0 file:bg-gold file:text-ink file:px-3 file:py-1.5 file:text-xs file:uppercase file:tracking-widest"
        />
        <span className="block mt-2 text-xs text-muted">
          Drop the C.O.A. here or choose a file. PDF, JPG, PNG, or HEIC, up to 15MB.
          {fileName ? ` Selected: ${fileName}` : ""}
        </span>
      </div>
      <span className="block mt-1 text-xs text-muted">{COA_EXPLAINER}</span>
      <button
        type="button"
        onClick={upload}
        disabled={pending}
        className="mt-3 border border-gold px-4 py-1.5 text-xs uppercase tracking-widest text-gold disabled:opacity-60"
      >
        {pending ? "Saving…" : coaUrl ? "Replace C.O.A." : "Upload C.O.A."}
      </button>
      {error ? <p className="mt-2 text-sm text-dont">{error}</p> : null}
      {message ? <p className="mt-2 text-sm text-gold-bright">{message}</p> : null}
    </div>
  );
}
