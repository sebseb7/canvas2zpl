import { createCanvas } from "canvas";

/**
 * Rotate a canvas 90° clockwise. A W×H source becomes H×W.
 *
 * @param {import('canvas').Canvas} source
 * @returns {import('canvas').Canvas}
 */
export function rotateCanvas90CW(source) {
  const width = source.width;
  const height = source.height;
  const canvas = createCanvas(height, width);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, height, width);
  ctx.translate(height, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(source, 0, 0);

  return canvas;
}
