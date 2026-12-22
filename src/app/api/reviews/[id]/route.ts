import { NextRequest, NextResponse } from "next/server";
import { parseLabelStateUpdate } from "@/lib/label-state";
import { prisma } from "@/lib/prisma";
import { canEditReview } from "@/lib/review-edit";
import { ownerLabelStateFromReviewEdit } from "@/lib/review-photos";
import { buildReviewContentUpdate, saveReviewContentUpdate } from "@/lib/review-update";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, disabled: true },
  });
  if (!user || user.disabled) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await context.params;
  const review = await prisma.review.findUnique({
    where: { id },
    include: { store: true, product: { select: { slug: true } } },
  });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

  if (!canEditReview(user, review)) {
    return NextResponse.json({ error: "You can only edit your own review." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });

  const labelStateEdit = ownerLabelStateFromReviewEdit(user, body);
  if (!labelStateEdit.ok) {
    return NextResponse.json({ error: labelStateEdit.error }, { status: labelStateEdit.status });
  }
  const parsedLabelState = labelStateEdit.update
    ? parseLabelStateUpdate(labelStateEdit.labelState)
    : null;
  if (parsedLabelState && !parsedLabelState.ok) {
    return NextResponse.json({ error: parsedLabelState.error }, { status: 400 });
  }

  // Authors cannot change moderation status through this route.
  const parsed = await buildReviewContentUpdate(review, body, { allowStatus: false });
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });

  const updated = await saveReviewContentUpdate(review.id, review.productId, parsed.data);
  if (parsedLabelState?.ok) {
    await prisma.product.update({
      where: { id: review.productId },
      data: { labelState: parsedLabelState.labelState },
    });
  }
  return NextResponse.json({
    ok: true,
    review: {
      id: updated.id,
      notes: updated.notes,
      photoOnly: updated.photoOnly,
      slug: review.product.slug,
    },
  });
}
