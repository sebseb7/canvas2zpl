const L = {
  0: "0001101",
  1: "0011001",
  2: "0010011",
  3: "0111101",
  4: "0100011",
  5: "0110001",
  6: "0101111",
  7: "0111011",
  8: "0110111",
  9: "0001011",
};

const G = {
  0: "0100111",
  1: "0110011",
  2: "0011011",
  3: "0100001",
  4: "0011101",
  5: "0111001",
  6: "0000101",
  7: "0010001",
  8: "0001001",
  9: "0010111",
};

const R = {
  0: "1110010",
  1: "1100110",
  2: "1101100",
  3: "1000010",
  4: "1011100",
  5: "1001110",
  6: "1010000",
  7: "1000100",
  8: "1001000",
  9: "1110100",
};

const PARITY = {
  0: "LLLLLL",
  1: "LLGLGG",
  2: "LLGGLG",
  3: "LLGGGL",
  4: "LGLLGG",
  5: "LGGLLG",
  6: "LGGGLL",
  7: "LGLGLG",
  8: "LGLGGL",
  9: "LGGLGL",
};

const START = "101";
const MIDDLE = "01010";
const END = "101";

/**
 * @param {string} digits12
 * @returns {number}
 */
export function ean13CheckDigit(digits12) {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(digits12[i]) * (i % 2 === 0 ? 1 : 3);
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * @param {string} code
 * @returns {string}
 */
export function encodeEan13(code) {
  const digits = code.replace(/\D/g, "");
  if (digits.length === 12) {
    return encodeEan13(digits + String(ean13CheckDigit(digits)));
  }
  if (digits.length !== 13) {
    throw new Error(`EAN-13 requires 12 or 13 digits, got ${digits.length}`);
  }

  const first = digits[0];
  const parity = PARITY[first];
  if (!parity) {
    throw new Error(`invalid EAN-13 first digit: ${first}`);
  }

  let bits = START;
  for (let i = 0; i < 6; i++) {
    const digit = Number(digits[i + 1]);
    bits += parity[i] === "L" ? L[digit] : G[digit];
  }
  bits += MIDDLE;
  for (let i = 7; i < 13; i++) {
    bits += R[Number(digits[i])];
  }
  bits += END;

  return bits;
}

export const EAN13_DATA_MODULES = 95;
export const EAN13_QUIET_MODULES = 11;

/**
 * Largest integer module width that fits the available dot width.
 *
 * @param {number} availableDots
 * @param {number} [quietModules=11]
 * @returns {number}
 */
export function moduleWidthForSpace(availableDots, quietModules = EAN13_QUIET_MODULES) {
  const totalModules = EAN13_DATA_MODULES + quietModules * 2;
  return Math.max(1, Math.floor(availableDots / totalModules));
}

/**
 * @param {number} moduleWidth
 * @param {number} [quietModules=11]
 * @returns {number}
 */
export function ean13WidthDots(moduleWidth, quietModules = EAN13_QUIET_MODULES) {
  return (EAN13_DATA_MODULES + quietModules * 2) * moduleWidth;
}

/**
 * Draw an EAN-13 barcode with integer module widths for 203 dpi ZPL output.
 *
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} code
 * @param {{ x: number, y: number, moduleWidth: number, barHeight: number, quietModules?: number, drawText?: boolean, textGap?: number, font?: string }} options
 * @returns {{ x: number, y: number, width: number, height: number, moduleWidth: number }}
 */
export function drawEan13(ctx, code, options) {
  const {
    x,
    y,
    moduleWidth,
    barHeight,
    quietModules = EAN13_QUIET_MODULES,
    drawText = true,
    textGap = 2,
    font = '14px "Outfit SemiBold"',
  } = options;

  const bits = encodeEan13(code);
  const digits = code.replace(/\D/g, "").padStart(13, "0").slice(-13);
  const width = ean13WidthDots(moduleWidth, quietModules);

  ctx.save();
  ctx.fillStyle = "#000000";
  ctx.imageSmoothingEnabled = false;

  let barX = x + quietModules * moduleWidth;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === "1") {
      ctx.fillRect(barX, y, moduleWidth, barHeight);
    }
    barX += moduleWidth;
  }

  if (drawText) {
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#000000";

    const textY = y + barHeight + textGap;
    const leftGroupStart = x + quietModules * moduleWidth + moduleWidth * 3;
    const leftGroupWidth = moduleWidth * 42;
    const rightGroupStart = leftGroupStart + leftGroupWidth + moduleWidth * 5;
    const rightGroupWidth = moduleWidth * 42;
    const digitWidth = moduleWidth * 7;

    ctx.textAlign = "left";
    ctx.fillText(digits[0], x + moduleWidth * 2, textY);
    for (let i = 0; i < 6; i++) {
      ctx.fillText(
        digits[i + 1],
        leftGroupStart + i * digitWidth + moduleWidth,
        textY,
      );
    }
    for (let i = 0; i < 6; i++) {
      ctx.fillText(
        digits[i + 7],
        rightGroupStart + i * digitWidth + moduleWidth,
        textY,
      );
    }
  }

  ctx.restore();

  const textHeight = drawText ? textGap + 14 : 0;
  return {
    x,
    y,
    width,
    height: barHeight + textHeight,
    moduleWidth,
  };
}
