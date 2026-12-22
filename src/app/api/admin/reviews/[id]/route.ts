import { NextRequest, NextResponse } from "next/server";
import { requireConfirm, requireFounderApi } from "@/lib/admin-auth";
import { deleteReviewAndFiles, REVIEW_STATUSES } from "@/lib/admin-reviews";
import { parseLabelStateUpdate } from "@/lib/label-state";
import { prisma } from "@/lib/prisma";
import { ownerLabelStateFromReviewEdit } from "@/lib/review-photos";
import { buildReviewContentUpdate, saveReviewContentUpdate } from "@/lib/review-update";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireFounderApi();
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const review = await prisma.review.findUnique({ where: { id }, include: { store: true } });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });

  const labelStateEdit = ownerLabelStateFromReviewEdit(auth.user, body);
  if (!labelStateEdit.ok) {
    return NextResponse.json({ error: labelStateEdit.error }, { status: labelStateEdit.status });
  }
  const parsedLabelState = labelStateEdit.update
    ? parseLabelStateUpdate(labelStateEdit.labelState)
    : null;
  if (parsedLabelState && !parsedLabelState.ok) {
    return NextResponse.json({ error: parsedLabelState.error }, { status: 400 });
  }

  if (body.status !== undefined) {
    const status = String(body.status);
    if (!REVIEW_STATUSES.includes(status as (typeof REVIEW_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
  }

  const parsed = await buildReviewContentUpdate(review, body, { allowStatus: true });
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });

  const updated = await saveReviewContentUpdate(review.id, review.productId, parsed.data);
  if (parsedLabelState?.ok) {
    await prisma.product.update({
      where: { id: review.productId },
      data: { labelState: parsedLabelState.labelState },
    });
  }
  return NextResponse.json({ ok: true, review: { id: updated.id, status: updated.status } });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireFounderApi();
  if (auth.error) return auth.error;
  const body = await request.json().catch(() => null);
  if (!requireConfirm(body)) {
    return NextResponse.json({ error: "Confirm the delete." }, { status: 400 });
  }
  const { id } = await context.params;
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  await deleteReviewAndFiles(id);
  return NextResponse.json({ ok: true });
}
