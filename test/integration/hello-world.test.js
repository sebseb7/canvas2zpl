import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderZplToPng } from "../helpers/labelary.js";
import { assertPng, readPngDimensions } from "../helpers/png.js";

describe("Labelary API", () => {
  it("renders a text ZPL label to PNG", async () => {
    const zpl = "^XA^CFA,50^FO100,100^FDHello World^FS^XZ";

    const png = await renderZplToPng(zpl, {
      widthInches: 4,
      heightInches: 6,
    });

    assertPng(png);
    const { width, height } = readPngDimensions(png);
    assert.ok(width > 0);
    assert.ok(height > 0);
  });
});
