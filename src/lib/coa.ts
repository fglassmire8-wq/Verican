import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { deleteStoredPhoto, runtimeUploadDir } from "@/lib/uploads";

export { COA_ACCEPT, COA_EXPLAINER } from "@/lib/coa-shared";

/**
 * C.O.A. (Certificate of Analysis — lab test results) attached to a review.
 * Optional. Stored on the same persistent upload volume as review photos,
 * in a "coa" subfolder of the review's folder: /media/<reviewId>/coa/<file>
 */

export const COA_MAX_BYTES = 15 * 1024 * 1024;

type CoaKind = { ext: "pdf" | "jpg" | "png" | "heic"; contentType: string };

const PDF: CoaKind = { ext: "pdf", contentType: "application/pdf" };
const JPG: CoaKind = { ext: "jpg", contentType: "image/jpeg" };
const PNG: CoaKind = { ext: "png", contentType: "image/png" };
const HEIC: CoaKind = { ext: "heic", contentType: "image/heic" };

const HEIC_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"]);

/** Detect the file type from its bytes, so a renamed or mislabeled file is rejected. */
export function detectCoaKind(bytes: Buffer): CoaKind | null {
  if (bytes.length >= 5 && bytes.subarray(0, 5).toString("latin1") === "%PDF-") return PDF;
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return JPG;
  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return PNG;
  }
  if (bytes.length >= 12 && bytes.subarray(4, 8).toString("latin1") === "ftyp") {
    const brand = bytes.subarray(8, 12).toString("latin1").toLowerCase();
    if (HEIC_BRANDS.has(brand)) return HEIC;
  }
  return null;
}

export function coaContentType(filename: string): string | null {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  if (ext === "pdf") return PDF.contentType;
  if (ext === "heic" || ext === "heif") return HEIC.contentType;
  return null;
}

/** Keep the reviewer's original name for display/download, stripped of unsafe characters. */
export function cleanCoaFileName(name: string, ext: string): string {
  const base = (name || "").split(/[\\/]/).pop() || "";
  const cleaned = base
    .replace(/[\u0000-\u001f\u007f"<>|:*?]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  if (!cleaned) return `coa.${ext}`;
  const hasExt = /\.[A-Za-z0-9]{2,5}$/.test(cleaned);
  return hasExt ? cleaned : `${cleaned}.${ext}`;
}

export type CoaCheck =
  | { ok: true; file: null }
  | { ok: true; file: { bytes: Buffer; kind: CoaKind; fileName: string } }
  | { ok: false; error: string };

/** Validate an optional C.O.A. upload from a form. Absent/empty → ok with no file. */
export async function checkCoaUpload(value: FormDataEntryValue | null): Promise<CoaCheck> {
  if (!(value instanceof File) || value.size === 0) return { ok: true, file: null };
  if (value.size > COA_MAX_BYTES) {
    return { ok: false, error: "The C.O.A. file must be 15MB or smaller." };
  }
  const bytes = Buffer.from(await value.arrayBuffer());
  const kind = detectCoaKind(bytes);
  if (!kind) {
    return { ok: false, error: "The C.O.A. must be a PDF, JPG, PNG, or HEIC file." };
  }
  return { ok: true, file: { bytes, kind, fileName: cleanCoaFileName(value.name, kind.ext) } };
}

function safeReviewId(reviewId: string): boolean {
  return /^[A-Za-z0-9_-]+$/.test(reviewId);
}

/** Write the C.O.A. to the upload volume. Returns the public /media path. */
export async function writeReviewCoa(
  reviewId: string,
  ext: string,
  bytes: Buffer,
): Promise<string> {
  if (!safeReviewId(reviewId)) throw new Error("Invalid review id.");
  const dir = path.join(runtimeUploadDir(), reviewId, "coa");
  await mkdir(dir, { recursive: true });
  const filename = `coa-${Date.now()}.${ext}`;
  await writeFile(path.join(dir, filename), bytes);
  return `/media/${reviewId}/coa/${filename}`;
}

/** Remove a stored C.O.A. file (only paths inside the uploads volume). */
export async function deleteReviewCoa(coaUrl: string | null | undefined): Promise<void> {
  if (!coaUrl || !coaUrl.startsWith("/media/")) return;
  await deleteStoredPhoto(coaUrl);
}
