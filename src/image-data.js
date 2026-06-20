/**
 * @param {import('canvas').ImageData | { data: Uint8ClampedArray, width: number, height: number }} imageData
 * @param {{ threshold?: number }} [options]
 * @returns {Uint8Array} One byte per pixel: 0 = white, 1 = black
 */
export function imageDataToMonochrome(imageData, options = {}) {
  const { threshold = 128 } = options;
  const { data, width, height } = imageData;
  const pixels = new Uint8Array(width * height);

  for (let i = 0; i < width * height; i++) {
    const offset = i * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    const a = data[offset + 3];

    if (a === 0) {
      pixels[i] = 0;
      continue;
    }

    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    pixels[i] = luminance < threshold ? 1 : 0;
  }

  return pixels;
}

/**
 * @param {import('canvas').Canvas | { width: number, height: number, getContext(type: '2d'): import('canvas').CanvasRenderingContext2D }} canvas
 * @param {{ threshold?: number }} [options]
 * @returns {Uint8Array}
 */
export function canvasToMonochrome(canvas, options = {}) {
  const context = canvas.getContext("2d");
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  return imageDataToMonochrome(imageData, options);
}
