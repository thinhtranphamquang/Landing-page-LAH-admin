import test from "node:test";
import assert from "node:assert/strict";
import { prepareImage, MAX_SOURCE_BYTES } from "../src/services/imagePreparation.js";

test("invalid file types, empty images and oversize originals are rejected before decoding", async () => {
  for (const file of [{type:"image/svg+xml",size:100},{type:"image/jpeg",size:0},{type:"image/jpeg",size:MAX_SOURCE_BYTES+1}]) {
    await assert.rejects(prepareImage(file), /tối đa 5 MB/);
  }
});
test("undecodable files get an actionable error instead of an upload", async t => {
  const original = globalThis.createImageBitmap;
  globalThis.createImageBitmap = async () => { throw new Error("decode"); };
  t.after(() => { if (original) globalThis.createImageBitmap = original; else delete globalThis.createImageBitmap; });
  await assert.rejects(prepareImage({type:"image/jpeg",size:100}), /Không đọc được ảnh/);
});
