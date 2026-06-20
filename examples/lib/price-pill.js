import { outfitFont } from "./font.js";

/** Shared pill sizing tuned for 203 dpi price labels. */
export const PRICE_PILL_DEFAULTS = {
  outerPadding: 2,
  paddingX: 18,
  paddingY: 9,
  maxFontSize: 72,
  fillWidth: 0.92,
  fillHeight: 0.85,
};

/**
 * @param {{ padding?: number, paddingX?: number, paddingY?: number }} options
 */
function resolvePadding(options) {
  if (options.paddingX != null || options.paddingY != null) {
    return {
      paddingX: options.paddingX ?? PRICE_PILL_DEFAULTS.paddingX,
      paddingY: options.paddingY ?? PRICE_PILL_DEFAULTS.paddingY,
    };
  }

  const padding = options.padding ?? PRICE_PILL_DEFAULTS.paddingX;
  return { paddingX: padding, paddingY: padding };
}

/**
 * @param {number | string} amount
 * @returns {string}
 */
export function formatPrice(amount) {
  const normalized =
    typeof amount === "number"
      ? amount.toFixed(2)
      : amount.replace(",", ".");

  const [whole, fraction = "00"] = normalized.split(".");
  const cents = fraction.padEnd(2, "0").slice(0, 2);
  return `${whole},${cents} €`;
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {{ padding?: number, paddingX?: number, paddingY?: number, fontSize: number }} options
 */
export function measurePricePill(ctx, text, options) {
  const { paddingX, paddingY } = resolvePadding(options);
  ctx.font = outfitFont(options.fontSize);

  const metrics = ctx.measureText(text);
  const ascent = metrics.actualBoundingBoxAscent;
  const descent = metrics.actualBoundingBoxDescent;
  const textHeight = ascent + descent;

  return {
    width: Math.ceil(metrics.width) + paddingX * 2,
    height: Math.ceil(textHeight) + paddingY * 2,
    textWidth: metrics.width,
    textHeight,
    ascent,
    descent,
  };
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {{ maxWidth: number, maxHeight: number, padding?: number, paddingX?: number, paddingY?: number, maxFontSize?: number, minFontSize?: number, fillWidth?: number, fillHeight?: number }} bounds
 */
export function fitPricePill(ctx, text, bounds) {
  const {
    maxWidth,
    maxHeight,
    maxFontSize = PRICE_PILL_DEFAULTS.maxFontSize,
    minFontSize = 8,
    fillWidth = PRICE_PILL_DEFAULTS.fillWidth,
    fillHeight = PRICE_PILL_DEFAULTS.fillHeight,
  } = bounds;

  const padding = resolvePadding(bounds);

  const targetW = maxWidth * fillWidth;
  const targetH = maxHeight * fillHeight;

  let fallback = null;

  for (let fontSize = maxFontSize; fontSize >= minFontSize; fontSize--) {
    const size = measurePricePill(ctx, text, { ...padding, fontSize });
    if (size.width <= targetW && size.height <= targetH) {
      return { fontSize, ...size };
    }
    if (!fallback && size.width <= maxWidth && size.height <= maxHeight) {
      fallback = { fontSize, ...size };
    }
  }

  if (fallback) {
    return fallback;
  }

  const fontSize = minFontSize;
  return { fontSize, ...measurePricePill(ctx, text, { ...padding, fontSize }) };
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {number} radius
 */
function fillRoundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw a black pill with equal padding and centered white SemiBold text.
 *
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {{ x: number, y: number, width: number, height: number, fontSize: number }} layout
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function drawPricePill(ctx, text, layout) {
  const { x, y, width, height, fontSize } = layout;
  const radius = height / 2;

  ctx.fillStyle = "#000000";
  fillRoundRect(ctx, x, y, width, height, radius);

  ctx.font = outfitFont(fontSize);
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, x + width / 2, y + height / 2);

  return { x, y, width, height };
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {{ x: number, y: number, maxWidth: number, maxHeight: number, padding?: number, paddingX?: number, paddingY?: number, maxFontSize?: number, minFontSize?: number, fillWidth?: number, fillHeight?: number, verticalAlign?: 'center' | 'bottom', horizontalAlign?: 'center' | 'left', bottomInset?: number, horizontalOffset?: number }} area
 */
export function drawFittedPricePill(ctx, text, area) {
  const fit = fitPricePill(ctx, text, area);
  const bottomInset = area.bottomInset ?? 0;
  const horizontalOffset = area.horizontalOffset ?? 0;

  const x =
    area.horizontalAlign === "left"
      ? area.x + horizontalOffset
      : area.x + Math.round((area.maxWidth - fit.width) / 2) + horizontalOffset;

  const y =
    area.verticalAlign === "bottom"
      ? area.y + area.maxHeight - fit.height - bottomInset
      : area.y + Math.round((area.maxHeight - fit.height) / 2);

  return drawPricePill(ctx, text, {
    x,
    y,
    width: fit.width,
    height: fit.height,
    fontSize: fit.fontSize,
  });
}
