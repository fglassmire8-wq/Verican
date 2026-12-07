import { test } from "node:test";
import assert from "node:assert/strict";
import { checkCoaUpload, cleanCoaFileName, detectCoaKind } from "./coa";

const pdf = Buffer.from("%PDF-1.4\n%test\n");
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const heic = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypheic"), Buffer.alloc(4)]);

test("detects PDF, JPG, PNG, HEIC by content", () => {
  assert.equal(detectCoaKind(pdf)?.ext, "pdf");
  assert.equal(detectCoaKind(jpg)?.ext, "jpg");
  assert.equal(detectCoaKind(png)?.ext, "png");
  assert.equal(detectCoaKind(heic)?.ext, "heic");
  assert.equal(detectCoaKind(Buffer.from("hello world!!")), null);
});

test("optional: missing or empty file is ok", async () => {
  assert.deepEqual(await checkCoaUpload(null), { ok: true, file: null });
  assert.deepEqual(await checkCoaUpload(new File([], "empty.pdf")), { ok: true, file: null });
});

test("rejects renamed non-COA files and files over 15MB", async () => {
  const bad = await checkCoaUpload(new File(["just text"], "coa.pdf", { type: "application/pdf" }));
  assert.equal(bad.ok, false);
  const big = Buffer.concat([pdf, Buffer.alloc(15 * 1024 * 1024)]);
  const tooBig = await checkCoaUpload(new File([big], "big.pdf"));
  assert.equal(tooBig.ok, false);
});

test("cleans original file names", () => {
  assert.equal(cleanCoaFileName("../../evil<script>.pdf", "pdf"), "evilscript.pdf");
  assert.equal(cleanCoaFileName("", "pdf"), "coa.pdf");
  assert.equal(cleanCoaFileName("Lab results", "pdf"), "Lab results.pdf");
});
