-- AlterTable (additive): state printed on the product label; NULL = not confirmed
ALTER TABLE "Product" ADD COLUMN "labelState" TEXT;
