import { writeFile } from "node:fs/promises";
import { createCanvas, loadImage } from "canvas";

/**
 * @param {string[]} imagePaths
 * @param {{
 *   columns?: number,
 *   gap?: number,
 *   padding?: number,
 *   background?: string,
 * }} [options]
 * @returns {Promise<Buffer>}
 */
export async function composeOverview(imagePaths, options = {}) {
  const {
    columns = 6,
    gap = 10,
    padding = 16,
    background = "#dddddd",
  } = options;

  if (imagePaths.length === 0) {
    throw new Error("composeOverview requires at least one image");
  }

  const images = await Promise.all(imagePaths.map((path) => loadImage(path)));
  const cellWidth = images[0].width;
  const cellHeight = images[0].height;
  const rows = Math.ceil(images.length / columns);

  const width = padding * 2 + columns * cellWidth + (columns - 1) * gap;
  const height = padding * 2 + rows * cellHeight + (rows - 1) * gap;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < images.length; i++) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const x = padding + col * (cellWidth + gap);
    const y = padding + row * (cellHeight + gap);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 1, y - 1, cellWidth + 2, cellHeight + 2);
    ctx.drawImage(images[i], x, y, cellWidth, cellHeight);
  }

  return canvas.toBuffer("image/png");
}

/**
 * @param {string[]} imagePaths
 * @param {string} outputPath
 * @param {Parameters<typeof composeOverview>[1]} [options]
 */
export async function writeOverview(imagePaths, outputPath, options) {
  const buffer = await composeOverview(imagePaths, options);
  await writeFile(outputPath, buffer);
  return outputPath;
}
