import { createCanvas } from "canvas";
import { canvasToMonochrome } from "../../src/image-data.js";

/**
 * @param {import('canvas').Canvas} canvas
 * @param {{ threshold?: number }} [options]
 * @returns {Buffer}
 */
export function canvasToBwPngBuffer(canvas, options = {}) {
  const { threshold = 128 } = options;
  const width = canvas.width;
  const height = canvas.height;
  const mono = canvasToMonochrome(canvas, { threshold });

  const bwCanvas = createCanvas(width, height);
  const ctx = bwCanvas.getContext("2d");
  const imageData = ctx.createImageData(width, height);

  for (let i = 0; i < width * height; i++) {
    const value = mono[i] ? 0 : 255;
    const offset = i * 4;
    imageData.data[offset] = value;
    imageData.data[offset + 1] = value;
    imageData.data[offset + 2] = value;
    imageData.data[offset + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);
  return bwCanvas.toBuffer("image/png");
}
