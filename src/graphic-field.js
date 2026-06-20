/**
 * Pack monochrome rows into ZPL ^GFA ASCII-hex graphic field data.
 *
 * @param {Uint8Array} rows - One byte per pixel: 0 = white, 1 = black
 * @param {number} width
 * @param {number} height
 * @returns {{ bytesPerRow: number, totalBytes: number, hex: string }}
 */
export function packGraphicField(rows, width, height) {
  const bytesPerRow = Math.ceil(width / 8);
  const totalBytes = bytesPerRow * height;
  const hexChars = [];

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;

    for (let byteIndex = 0; byteIndex < bytesPerRow; byteIndex++) {
      let byte = 0;
      const startX = byteIndex * 8;

      for (let bit = 0; bit < 8; bit++) {
        const x = startX + bit;
        if (x < width && rows[rowOffset + x]) {
          byte |= 0x80 >> bit;
        }
      }

      hexChars.push(byte.toString(16).toUpperCase().padStart(2, "0"));
    }
  }

  return {
    bytesPerRow,
    totalBytes,
    hex: hexChars.join(""),
  };
}

/**
 * @param {{ bytesPerRow: number, totalBytes: number, hex: string }} packed
 * @returns {string}
 */
export function formatGraphicField(packed) {
  const { totalBytes, bytesPerRow, hex } = packed;
  return `^GFA,${totalBytes},${totalBytes},${bytesPerRow},${hex}`;
}
