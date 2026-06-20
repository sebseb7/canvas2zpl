import { mmToDots } from "./dpi.js";
import { registerOutfit, OUTFIT_FAMILY } from "./font.js";
import {
  formatPrice,
  drawFittedPricePill,
  PRICE_PILL_DEFAULTS,
} from "./price-pill.js";
import {
  drawEan13,
  moduleWidthForSpace,
  ean13WidthDots,
} from "./ean13.js";
import { drawMultilineText } from "./draw-multiline-text.js";
import { createLabelCanvas } from "./output.js";

const LABEL_WIDTH_MM = 57.15;
const LABEL_HEIGHT_MM = 31.75;
const PRICE_COLUMN_RATIO = 0.44;
const COLUMN_GAP = 4;
const BOTTOM_INSET = 5;
const PRICE_SHIFT_LEFT = 6;

const NAME_MIN_FONT_SIZE = 12;
const NAME_MAX_FONT_SIZE = 104;

/**
 * @param {string} name
 * @param {string} barcode
 * @param {number | string} amount
 * @returns {import('canvas').Canvas}
 */
export function buildShelfLabel(name, barcode, amount) {
  registerOutfit();

  const width = mmToDots(LABEL_WIDTH_MM);
  const height = mmToDots(LABEL_HEIGHT_MM);
  const canvas = createLabelCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const innerX = PRICE_PILL_DEFAULTS.outerPadding;
  const innerY = PRICE_PILL_DEFAULTS.outerPadding;
  const innerWidth = width - PRICE_PILL_DEFAULTS.outerPadding * 2;
  const innerHeight = height - PRICE_PILL_DEFAULTS.outerPadding * 2;

  const priceColumnWidth = Math.round(innerWidth * PRICE_COLUMN_RATIO);
  const infoColumnWidth = innerWidth - priceColumnWidth - COLUMN_GAP;
  const innerBottom = innerY + innerHeight - BOTTOM_INSET;

  const moduleWidth = moduleWidthForSpace(infoColumnWidth);
  const barcodeFontSize = Math.max(10, moduleWidth * 5);
  const barcodeTextGap = 2;
  const barHeight = Math.max(12, Math.round(innerHeight * 0.18));
  const barcodeBlockHeight = barHeight + barcodeTextGap + barcodeFontSize;
  const barcodeTop = innerBottom - barcodeBlockHeight;
  const barcodeWidth = ean13WidthDots(moduleWidth);
  const nameAreaHeight = barcodeTop;

  drawMultilineText(ctx, name, {
    font: `"${OUTFIT_FAMILY}"`,
    weight: "600",
    rect: {
      x: 10,
      y: 10,
      width: width - 20,
      height: nameAreaHeight - 40,
    },
    lineHeight: 1.1,
    minFontSize: NAME_MIN_FONT_SIZE,
    maxFontSize: NAME_MAX_FONT_SIZE,
    fillStyle: "#000000",
  });

  drawEan13(ctx, barcode, {
    x: innerX + Math.round((infoColumnWidth - barcodeWidth) / 2),
    y: barcodeTop,
    moduleWidth,
    barHeight,
    textGap: barcodeTextGap,
    font: `${barcodeFontSize}px "${OUTFIT_FAMILY}"`,
  });

  const priceText = formatPrice(amount);
  drawFittedPricePill(ctx, priceText, {
    x: innerX + infoColumnWidth + COLUMN_GAP,
    y: innerY,
    maxWidth: priceColumnWidth,
    maxHeight: innerHeight,
    paddingX: PRICE_PILL_DEFAULTS.paddingX,
    paddingY: PRICE_PILL_DEFAULTS.paddingY,
    maxFontSize: PRICE_PILL_DEFAULTS.maxFontSize,
    fillWidth: PRICE_PILL_DEFAULTS.fillWidth,
    fillHeight: PRICE_PILL_DEFAULTS.fillHeight,
    verticalAlign: "bottom",
    horizontalAlign: "left",
    bottomInset: BOTTOM_INSET,
    horizontalOffset: -PRICE_SHIFT_LEFT,
  });

  return canvas;
}

export { formatPrice };
