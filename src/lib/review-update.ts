import { prisma } from "@/lib/prisma";
import { parseStarRating } from "@/lib/rating";
import { applySubmittedBatchId, normalizeBatchId } from "@/lib/batch-id";
import { normalizeReviewNotes, photoOnlyAfterNotesSave } from "@/lib/review-edit";

function optionalString(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const text = String(value).trim();
  return text ? text : null;
}

export type ReviewUpdateResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string; status: number };

/**
 * Build a Prisma review update from a JSON body. Authors and the founder share
 * this for review content. Status changes stay on the founder admin path.
 */
export async function buildReviewContentUpdate(
  review: {
    photoOnly: boolean;
    notes: string;
    store: { name: string; city: string; state: string } | null;
  },
  body: Record<string, unknown>,
  options: { allowStatus?: boolean; requireNotesIfWritten?: boolean } = {},
): Promise<ReviewUpdateResult> {
  const data: Record<string, unknown> = {};
  const requireNotesIfWritten = options.requireNotesIfWritten !== false;

  if (body.notes !== undefined) {
    const notes = normalizeReviewNotes(body.notes);
    if (!notes && requireNotesIfWritten && !review.photoOnly) {
      return { ok: false, error: "Notes are required.", status: 400 };
    }
    data.notes = notes;
    data.photoOnly = photoOnlyAfterNotesSave(review.photoOnly, notes);
  }

  if (body.amount !== undefined) {
    data.amount = String(body.amount ?? "").trim();
  }
  if (body.price !== undefined || body.priceCents !== undefined) {
    const price = body.priceCents !== undefined ? Number(body.priceCents) / 100 : Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      return { ok: false, error: "Enter a valid price in dollars.", status: 400 };
    }
    data.priceCents = Math.round(price * 100);
  }
  if (body.priceIncludesTax !== undefined) data.priceIncludesTax = Boolean(body.priceIncludesTax);
  if (body.pricePerGramCents !== undefined) {
    if (body.pricePerGramCents === null || body.pricePerGramCents === "") data.pricePerGramCents = null;
    else {
      const n = Number(body.pricePerGramCents);
      if (!Number.isFinite(n) || n < 0) {
        return { ok: false, error: "Enter a valid price per gram.", status: 400 };
      }
      data.pricePerGramCents = Math.round(n);
    }
  }
  if (body.pricePerGram !== undefined) {
    if (body.pricePerGram === null || body.pricePerGram === "") data.pricePerGramCents = null;
    else {
      const n = Number(body.pricePerGram);
      if (!Number.isFinite(n) || n < 0) {
        return { ok: false, error: "Enter a valid price per gram.", status: 400 };
      }
      data.pricePerGramCents = Math.round(n * 100);
    }
  }
  if (body.verdict !== undefined) {
    const verdict = String(body.verdict ?? "").trim();
    if (verdict && verdict !== "BUY" && verdict !== "DONT_BUY") {
      return { ok: false, error: "Verdict must be BUY or DON'T BUY.", status: 400 };
    }
    data.verdict = verdict;
  }
  if (options.allowStatus && body.status !== undefined) {
    data.status = String(body.status);
  }
  if (body.harvestDate !== undefined) data.harvestDate = optionalString(body.harvestDate);
  if (body.expDate !== undefined) data.expDate = optionalString(body.expDate);
  if (body.topTerpene !== undefined) data.topTerpene = optionalString(body.topTerpene);
  if (body.batchId !== undefined) {
    const batch = normalizeBatchId(body.batchId);
    if (!batch.ok) return { ok: false, error: batch.error, status: 400 };
    data.batchId = batch.batchId;
  }
  if (body.thcPercent !== undefined) {
    if (body.thcPercent === null || body.thcPercent === "") data.thcPercent = null;
    else {
      const n = Number(body.thcPercent);
      if (!Number.isFinite(n)) return { ok: false, error: "THC % must be a number.", status: 400 };
      data.thcPercent = n;
    }
  }
  if (body.thcaPercent !== undefined) {
    if (body.thcaPercent === null || body.thcaPercent === "") data.thcaPercent = null;
    else {
      const n = Number(body.thcaPercent);
      if (!Number.isFinite(n)) return { ok: false, error: "THCa % must be a number.", status: 400 };
      data.thcaPercent = n;
    }
  }
  if (body.rating !== undefined) {
    const parsed = parseStarRating(body.rating === "" || body.rating === null ? null : body.rating);
    if (!parsed.ok) return { ok: false, error: parsed.error, status: 400 };
    data.rating = parsed.halves;
  }
  if (body.createdAt !== undefined) {
    const createdAt = new Date(String(body.createdAt));
    if (Number.isNaN(createdAt.getTime())) {
      return { ok: false, error: "Enter a valid purchase date.", status: 400 };
    }
    data.createdAt = createdAt;
  }
  if (body.storeName !== undefined || body.storeCity !== undefined || body.storeState !== undefined) {
    const name = String(body.storeName ?? review.store?.name ?? "").trim();
    const city = String(body.storeCity ?? review.store?.city ?? "").trim();
    const state = String(body.storeState ?? review.store?.state ?? "")
      .trim()
      .toUpperCase();
    if (!name && !city && !state) {
      data.storeId = null;
    } else if (!name || !city || !state) {
      return { ok: false, error: "Store name, city, and state are required.", status: 400 };
    } else {
      const store = await prisma.store.upsert({
        where: { name_city_state: { name, city, state } },
        update: {},
        create: { name, city, state },
      });
      data.storeId = store.id;
    }
  }

  return { ok: true, data };
}

export async function saveReviewContentUpdate(
  reviewId: string,
  productId: string,
  data: Record<string, unknown>,
) {
  const updated = await prisma.review.update({ where: { id: reviewId }, data });
  if (updated.status === "APPROVED" && (data.status === "APPROVED" || data.batchId !== undefined)) {
    await applySubmittedBatchId(productId, updated.batchId);
  }
  return updated;
}
