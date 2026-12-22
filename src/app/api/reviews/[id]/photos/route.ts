import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addPhotosToReview, photoFilesFromForm } from "@/lib/review-photo-upload";
import { reviewPhotoUploadAccess } from "@/lib/review-photos";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, role: true, disabled: true },
      })
    : null;

  const { id } = await context.params;
  const review = await prisma.review.findUnique({
    where: { id },
    include: { photos: true, product: true },
  });

  const access = reviewPhotoUploadAccess(user, review);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }
  if (!review) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  const form = await request.formData();
  const files = photoFilesFromForm(form);
  const result = await addPhotosToReview(review, files);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, photos: result.photos });
}
