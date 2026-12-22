import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import type { PrismaClient } from "@prisma/client";

const dbDir = mkdtempSync(path.join(tmpdir(), "gv-photo-upload-"));
const dbPath = path.join(dbDir, "test.db");
process.env.DATABASE_URL = `file:${dbPath}`;
process.env.UPLOAD_DIR = path.join(dbDir, "uploads");

async function jpegFile(name: string) {
  const bytes = await sharp({
    create: { width: 24, height: 24, channels: 3, background: { r: 40, g: 180, b: 90 } },
  })
    .jpeg()
    .toBuffer();
  return new File([bytes], name, { type: "image/jpeg" });
}

describe("addPhotosToReview", () => {
  let prisma: PrismaClient;
  let addPhotosToReview: typeof import("./review-photo-upload").addPhotosToReview;
  let reviewId = "";
  const strain = "Photo Test Kush";

  before(async () => {
    execFileSync("npx", ["prisma", "migrate", "deploy"], {
      cwd: process.cwd(),
      env: process.env,
      stdio: "pipe",
    });
    ({ prisma } = await import("./prisma"));
    ({ addPhotosToReview } = await import("./review-photo-upload"));

    const user = await prisma.user.create({
      data: {
        email: "author@example.com",
        passwordHash: "x",
        name: "Author",
        role: "MEMBER",
      },
    });
    const brand = await prisma.brand.create({ data: { name: "Photo Test Brand" } });
    const product = await prisma.product.create({
      data: { slug: "photo-test-kush", strain, brandId: brand.id },
    });
    const review = await prisma.review.create({
      data: {
        productId: product.id,
        userId: user.id,
        amount: "3.5g",
        priceCents: 4000,
        notes: "Photo upload fixture.",
        verdict: "BUY",
      },
    });
    reviewId = review.id;
  });

  after(async () => {
    await prisma.$disconnect();
    rmSync(dbDir, { recursive: true, force: true });
  });

  it("stores optimized photos on that review only", async () => {
    const review = await prisma.review.findUniqueOrThrow({
      where: { id: reviewId },
      include: { photos: true, product: true },
    });
    const result = await addPhotosToReview(review, [await jpegFile("one.jpg"), await jpegFile("two.jpg")]);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.photos.length, 2);
    const stored = await prisma.photo.findMany({
      where: { reviewId },
      orderBy: { sortOrder: "asc" },
    });
    assert.equal(stored.length, 2);
    assert.equal(stored[0]?.alt, `${strain} photo 1`);
    const otherCount = await prisma.photo.count({ where: { reviewId: { not: reviewId } } });
    assert.equal(otherCount, 0);
  });

  it("rejects uploads that would pass the 8-photo limit", async () => {
    const review = await prisma.review.findUniqueOrThrow({
      where: { id: reviewId },
      include: { photos: true, product: true },
    });
    const extras = [];
    for (let i = 0; i < 7; i++) extras.push(await jpegFile(`extra-${i}.jpg`));
    const result = await addPhotosToReview(review, extras);
    assert.equal(result.ok, false);
    if (result.ok) return;
    assert.equal(result.error, "Up to 8 photos.");
    assert.equal(await prisma.photo.count({ where: { reviewId } }), 2);
  });
});
