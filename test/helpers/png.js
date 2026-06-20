import assert from "node:assert/strict";

/**
 * @param {Buffer} buffer
 */
export function assertPng(buffer) {
  assert.ok(Buffer.isBuffer(buffer), "expected a Buffer");
  assert.equal(buffer.readUInt32BE(0), 0x89504e47, "expected PNG signature");
}

/**
 * @param {Buffer} buffer
 * @returns {{ width: number, height: number }}
 */
export function readPngDimensions(buffer) {
  assertPng(buffer);
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

/**
 * @param {{ width: number, height: number }} actual
 * @param {{ width: number, height: number }} expected
 * @param {number} [tolerance=1]
 */
export function assertDimensionsNear(actual, expected, tolerance = 1) {
  assert.ok(
    Math.abs(actual.width - expected.width) <= tolerance,
    `width ${actual.width} not within ${tolerance}px of ${expected.width}`,
  );
  assert.ok(
    Math.abs(actual.height - expected.height) <= tolerance,
    `height ${actual.height} not within ${tolerance}px of ${expected.height}`,
  );
}
