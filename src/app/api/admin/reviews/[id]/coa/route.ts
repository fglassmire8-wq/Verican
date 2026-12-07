import { NextRequest, NextResponse } from "next/server";
import { requireConfirm, requireFounderApi } from "@/lib/admin-auth";
import { checkCoaUpload, deleteReviewCoa, writeReviewCoa } from "@/lib/coa";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Founder: attach or replace the C.O.A. file on an existing review. */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireFounderApi();
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const review = await prisma.review.findUnique({ where: { id }, select: { id: true, coaUrl: true } });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

  const form = await request.formData();
  const check = await checkCoaUpload(form.get("coa"));
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
  if (!check.file) return NextResponse.json({ error: "Choose a C.O.A. file." }, { status: 400 });

  const coaUrl = await writeReviewCoa(review.id, check.file.kind.ext, check.file.bytes);
  await prisma.review.update({
    where: { id: review.id },
    data: { coaUrl, coaFileName: check.file.fileName },
  });
  if (review.coaUrl && review.coaUrl !== coaUrl) await deleteReviewCoa(review.coaUrl);
  return NextResponse.json({ ok: true, coaUrl, coaFileName: check.file.fileName });
}

/** Founder: remove the C.O.A. file from a review. */
export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireFounderApi();
  if (auth.error) return auth.error;
  const body = await request.json().catch(() => null);
  if (!requireConfirm(body)) {
    return NextResponse.json({ error: "Confirm the removal." }, { status: 400 });
  }
  const { id } = await context.params;
  const review = await prisma.review.findUnique({ where: { id }, select: { id: true, coaUrl: true } });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  await prisma.review.update({ where: { id }, data: { coaUrl: null, coaFileName: null } });
  await deleteReviewCoa(review.coaUrl);
  return NextResponse.json({ ok: true });
}
