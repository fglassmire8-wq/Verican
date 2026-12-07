"use client";

import { useRef, useState } from "react";
import { COA_ACCEPT, COA_EXPLAINER } from "@/lib/coa-shared";

/**
 * Optional C.O.A. file picker with drag-and-drop. Used on the review form
 * (name="coa", submitted with the review) — the admin editor has its own.
 */
export function CoaField() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);

  return (
    <div className="block text-sm sm:col-span-2">
      <span className="text-[11px] uppercase tracking-[0.2em] text-gold">C.O.A. (optional)</span>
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
        className={`mt-1 border border-dashed px-3 py-3 ${
          dragging ? "border-gold bg-panel-2" : "border-line bg-panel"
        }`}
      >
        <input
          ref={inputRef}
          name="coa"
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
    </div>
  );
}
