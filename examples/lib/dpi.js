/** Zebra 203 dpi (8 dpmm). */
export const DPI = 203;

/**
 * @param {number} mm
 * @returns {number}
 */
export function mmToDots(mm) {
  return Math.round((mm / 25.4) * DPI);
}

/**
 * @param {number} dots
 * @returns {number}
 */
export function dotsToMm(dots) {
  return (dots / DPI) * 25.4;
}
