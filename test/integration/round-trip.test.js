import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { createCanvas, loadImage } from "canvas";
import { canvasToZpl } from "../../src/canvas-to-zpl.js";
import { canvasToBwPngBuffer } from "../helpers/canvas-bw-png.js";
import { dotsToLabelInches, renderZplToPng } from "../helpers/labelary.js";
import { assertPng, assertDimensionsNear, readPngDimensions } from "../helpers/png.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = join(__dirname, "..", "output");

async function writeArtifact(name, buffer) {
  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, name), buffer);
}

/**
 * @param {import('canvas').Canvas} canvas
 * @param {number} dpmm
 */
function labelSizeForCanvas(canvas, dpmm = 8) {
  const widthInches = dotsToLabelInches(canvas.width, dpmm);
  const heightInches = dotsToLabelInches(canvas.height, dpmm);
  return { widthInches, heightInches, dpmm };
}

describe("canvas round-trip", () => {
  it("exports a black-and-white PNG from canvas pixels", async () => {
    const canvas = createCanvas(32, 16);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 32, 16);
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 16, 16);

    const png = canvasToBwPngBuffer(canvas);
    assertPng(png);

    const { width, height } = readPngDimensions(png);
    assert.equal(width, 32);
    assert.equal(height, 16);

    const img = await loadImage(png);
    const sample = createCanvas(1, 1);
    const sampleCtx = sample.getContext("2d");
    sampleCtx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
    const left = sampleCtx.getImageData(0, 0, 1, 1).data[0];
    sampleCtx.drawImage(img, 16, 0, 1, 1, 0, 0, 1, 1);
    const right = sampleCtx.getImageData(0, 0, 1, 1).data[0];

    assert.equal(left, 0, "left half should be black");
    assert.equal(right, 255, "right half should be white");

    await writeArtifact("half-bar-bw.png", png);
  });

  it("converts canvas to ZPL and renders back to PNG via Labelary", async () => {
    const canvas = createCanvas(64, 64);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "black";
    ctx.fillRect(8, 8, 48, 48);

    const bwPng = canvasToBwPngBuffer(canvas);
    const { widthInches, heightInches, dpmm } = labelSizeForCanvas(canvas);
    const zpl = canvasToZpl(canvas, {
      labelWidth: canvas.width,
      labelLength: canvas.height,
    });

    assert.match(zpl, /\^GFA,/);

    const labelPng = await renderZplToPng(zpl, { widthInches, heightInches, dpmm });
    assertPng(labelPng);

    const { width, height } = readPngDimensions(labelPng);
    assertDimensionsNear({ width, height }, canvas);

    await writeArtifact("square-bw.png", bwPng);
    await writeArtifact("square.zpl", Buffer.from(zpl, "utf8"));
    await writeArtifact("square-labelary.png", labelPng);
  });

  it("renders canvas text through ZPL and Labelary", async () => {
    const canvas = createCanvas(160, 48);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 160, 48);
    ctx.fillStyle = "black";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("ZPL", 12, 34);

    const bwPng = canvasToBwPngBuffer(canvas);
    const { widthInches, heightInches, dpmm } = labelSizeForCanvas(canvas);
    const zpl = canvasToZpl(canvas, {
      labelWidth: canvas.width,
      labelLength: canvas.height,
    });

    const labelPng = await renderZplToPng(zpl, { widthInches, heightInches, dpmm });

    assertPng(bwPng);
    assertPng(labelPng);
    assertDimensionsNear(readPngDimensions(labelPng), canvas);

    await writeArtifact("text-bw.png", bwPng);
    await writeArtifact("text-labelary.png", labelPng);
  });
});
