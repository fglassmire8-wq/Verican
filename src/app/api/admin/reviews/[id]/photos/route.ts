import { NextRequest, NextResponse } from "next/server";
import { requireFounderApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { addPhotosToReview, photoFilesFromForm } from "@/lib/review-photo-upload";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireFounderApi();
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const review = await prisma.review.findUnique({
    where: { id },
    include: { photos: true, product: true },
  });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

  const form = await request.formData();
  const files = photoFilesFromForm(form);
  const result = await addPhotosToReview(review, files);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, photos: result.photos });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireFounderApi();
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const review = await prisma.review.findUnique({
    where: { id },
    include: { photos: { orderBy: { sortOrder: "asc" } } },
  });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { coverId?: unknown; order?: unknown } | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });

  let ids: string[] | null = null;
  if (Array.isArray(body.order)) {
    ids = body.order.map((value) => String(value));
  } else if (body.coverId) {
    const coverId = String(body.coverId);
    ids = [coverId, ...review.photos.map((photo) => photo.id).filter((photoId) => photoId !== coverId)];
  }
  if (!ids) return NextResponse.json({ error: "Provide order or coverId." }, { status: 400 });

  const current = new Set(review.photos.map((photo) => photo.id));
  if (ids.length !== current.size || ids.some((photoId) => !current.has(photoId))) {
    return NextResponse.json({ error: "Order must include every photo once." }, { status: 400 });
  }
  await prisma.$transaction(
    ids.map((photoId, index) => prisma.photo.update({ where: { id: photoId }, data: { sortOrder: index } })),
  );
  return NextResponse.json({ ok: true });
}
