import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatGraphicField, packGraphicField } from "../src/graphic-field.js";
import { imageDataToMonochrome } from "../src/image-data.js";

describe("packGraphicField", () => {
  it("encodes an 8x1 black bar", () => {
    const rows = new Uint8Array([1, 1, 1, 1, 1, 1, 1, 1]);
    const packed = packGraphicField(rows, 8, 1);

    assert.equal(packed.bytesPerRow, 1);
    assert.equal(packed.totalBytes, 1);
    assert.equal(packed.hex, "FF");
    assert.equal(formatGraphicField(packed), "^GFA,1,1,1,FF");
  });

  it("pads partial rows with white bits", () => {
    const rows = new Uint8Array([1, 0, 0, 0, 0]);
    const packed = packGraphicField(rows, 5, 1);

    assert.equal(packed.bytesPerRow, 1);
    assert.equal(packed.hex, "80");
  });
});

describe("imageDataToMonochrome", () => {
  it("treats transparent pixels as white", () => {
    const imageData = {
      width: 2,
      height: 1,
      data: new Uint8ClampedArray([
        0, 0, 0, 0,
        0, 0, 0, 255,
      ]),
    };

    const rows = imageDataToMonochrome(imageData, { threshold: 128 });
    assert.deepEqual([...rows], [0, 1]);
  });
});
