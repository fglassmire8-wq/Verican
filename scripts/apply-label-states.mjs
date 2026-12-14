/**
 * Idempotent Product.labelState upkeep (state printed on the product LABEL).
 * - Source: scripts/data/label-states.json, keyed by product slug.
 * - Writes ONLY Product.labelState, and only for rows whose state is "NJ" or "PA".
 * - Rows with state null/"UNKNOWN" (label not legible) are left untouched.
 * - Slugs that do not exist in this database are skipped. Nothing else is read or written.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rows = JSON.parse(readFileSync(path.join(root, "scripts/data/label-states.json"), "utf8"));
const prisma = new PrismaClient();
const ALLOWED = new Set(["NJ", "PA"]);

async function main() {
  let set = 0;
  let same = 0;
  let missing = 0;
  let unconfirmed = 0;
  for (const row of rows) {
    const slug = String(row.slug || "").trim();
    const state = String(row.state || "").trim().toUpperCase();
    if (!slug) continue;
    if (!ALLOWED.has(state)) {
      unconfirmed += 1;
      continue;
    }
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true, labelState: true },
    });
    if (!product) {
      missing += 1;
      continue;
    }
    if (product.labelState === state) {
      same += 1;
      continue;
    }
    await prisma.product.update({ where: { id: product.id }, data: { labelState: state } });
    set += 1;
    console.log(`label-state set: ${slug} = ${state}`);
  }
  console.log(
    `label-state apply done: set=${set} already=${same} no-such-product=${missing} unconfirmed-skipped=${unconfirmed}`,
  );
}

main()
  .catch((error) => {
    console.error("label-state apply failed:", error);
    // Never block boot on a label-state problem.
  })
  .finally(() => prisma.$disconnect());
