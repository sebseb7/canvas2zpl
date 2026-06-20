import { canvasToMonochrome } from "./image-data.js";
import { formatGraphicField, packGraphicField } from "./graphic-field.js";

/**
 * @typedef {Object} CanvasToZplOptions
 * @property {number} [x=0] Field origin X in dots
 * @property {number} [y=0] Field origin Y in dots
 * @property {number} [threshold=128] Grayscale cutoff; darker pixels print black
 * @property {boolean} [wrapLabel=true] Wrap output in ^XA ... ^XZ
 * @property {number} [labelWidth] ^PW value in dots
 * @property {number} [labelLength] ^LL value in dots
 * @property {string | false} [printRate="2,2,2"] ^PR print/slew/backfeed speeds; false to omit
 */

/**
 * Convert a node-canvas bitmap to a ZPL label string.
 *
 * @param {import('canvas').Canvas} canvas
 * @param {CanvasToZplOptions} [options]
 * @returns {string}
 */
export function canvasToZpl(canvas, options = {}) {
  const {
    x = 0,
    y = 0,
    threshold = 128,
    wrapLabel = true,
    labelWidth,
    labelLength,
    printRate = "2,2,2",
  } = options;

  const width = canvas.width;
  const height = canvas.height;
  const monochrome = canvasToMonochrome(canvas, { threshold });
  const packed = packGraphicField(monochrome, width, height);
  const graphicField = formatGraphicField(packed);

  const parts = [];

  if (wrapLabel) {
    parts.push("^XA");
    if (printRate) {
      parts.push(`^PR${printRate}`);
    }
    if (labelWidth != null) {
      parts.push(`^PW${labelWidth}`);
    }
    if (labelLength != null) {
      parts.push(`^LL${labelLength}`);
    }
  }

  parts.push(`^FO${x},${y}${graphicField}^FS`);

  if (wrapLabel) {
    parts.push("^XZ");
  }

  return parts.join("\n");
}

/**
 * @param {import('canvas').Canvas} canvas
 * @param {Omit<CanvasToZplOptions, 'wrapLabel'>} [options]
 * @returns {string}
 */
export function canvasToGraphicField(canvas, options = {}) {
  return canvasToZpl(canvas, { ...options, wrapLabel: false });
}
