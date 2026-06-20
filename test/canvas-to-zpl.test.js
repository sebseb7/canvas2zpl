import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createCanvas } from "canvas";
import { canvasToGraphicField, canvasToZpl } from "../src/canvas-to-zpl.js";

describe("canvasToZpl", () => {
  it("converts a simple canvas drawing to ZPL", () => {
    const canvas = createCanvas(16, 16);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 8, 16);

    const zpl = canvasToZpl(canvas, { labelWidth: 16, labelLength: 16 });

    assert.match(zpl, /^\^XA/);
    assert.match(zpl, /\^XZ$/);
    assert.match(zpl, /\^FO0,0\^GFA,/);
    assert.match(zpl, /\^PR2,2,2/);
    assert.match(zpl, /\^PW16/);
    assert.match(zpl, /\^LL16/);
  });

  it("can return only the graphic field", () => {
    const canvas = createCanvas(8, 8);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 8, 8);

    const field = canvasToGraphicField(canvas, { x: 10, y: 20 });

    assert.match(field, /^\^FO10,20\^GFA,/);
    assert.doesNotMatch(field, /\^XA/);
  });
});
