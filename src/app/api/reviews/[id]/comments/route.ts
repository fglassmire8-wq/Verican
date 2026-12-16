import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  canPostReviewComment,
  normalizeReviewCommentBody,
  type PublicReviewComment,
} from "@/lib/review-comments";
import { getSession } from "@/lib/session";

async function readRawBody(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await request.json().catch(() => null);
    if (!json || typeof json !== "object") return undefined;
    return (json as { body?: unknown }).body;
  }
  const form = await request.formData().catch(() => null);
  const value = form?.get("body");
  return typeof value === "string" ? value : undefined;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, role: true, affiliateStatus: true, disabled: true },
  });
  if (!user || user.disabled) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!canPostReviewComment(user)) {
    return NextResponse.json(
      { error: "Only verified members can comment." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const review = await prisma.review.findUnique({
    where: { id },
    select: { id: true, status: true },
  });
  if (!review || review.status !== "APPROVED") {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  const normalized = normalizeReviewCommentBody(await readRawBody(request));
  if ("error" in normalized) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  const comment = await prisma.reviewComment.create({
    data: { reviewId: review.id, userId: user.id, body: normalized.body },
    include: {
      user: { select: { name: true, role: true, affiliateStatus: true } },
    },
  });

  const payload: PublicReviewComment = {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    user: comment.user,
  };
  return NextResponse.json({ comment: payload });
}
