import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas } from "canvas";
import { canvasToZpl } from "../../src/index.js";
import { dotsToMm } from "./dpi.js";
import { rotateCanvas90CW } from "./rotate-canvas.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = join(__dirname, "..", "output");

/**
 * @param {import('canvas').Canvas} canvas
 * @param {string} basename
 * @param {{ rotate90?: boolean }} [options]
 */
export async function writeLabelOutputs(canvas, basename, options = {}) {
  await mkdir(outputDir, { recursive: true });

  const outputCanvas = options.rotate90 ? rotateCanvas90CW(canvas) : canvas;

  const zpl = canvasToZpl(outputCanvas, {
    labelWidth: outputCanvas.width,
    labelLength: outputCanvas.height,
  });

  const zplPath = join(outputDir, `${basename}.zpl`);
  const pngPath = join(outputDir, `${basename}.png`);

  await writeFile(zplPath, zpl, "utf8");
  await writeFile(pngPath, outputCanvas.toBuffer("image/png"));

  return {
    zplPath,
    pngPath,
    widthDots: outputCanvas.width,
    heightDots: outputCanvas.height,
    widthMm: dotsToMm(outputCanvas.width).toFixed(2),
    heightMm: dotsToMm(outputCanvas.height).toFixed(2),
  };
}

/**
 * @param {number} widthDots
 * @param {number} heightDots
 * @returns {import('canvas').Canvas}
 */
export function createLabelCanvas(widthDots, heightDots) {
  const canvas = createCanvas(widthDots, heightDots);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, widthDots, heightDots);
  return canvas;
}
