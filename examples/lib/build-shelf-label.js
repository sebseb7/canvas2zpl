import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadImage } from "canvas";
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

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = join(__dirname, "..", "logo.png");

/** @type {Promise<import('canvas').Image> | null} */
let logoPromise = null;

function getLogo() {
  if (!logoPromise) logoPromise = loadImage(LOGO_PATH);
  return logoPromise;
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {import('canvas').Image} image
 * @param {{
 *   x: number,
 *   y: number,
 *   width: number,
 *   height: number,
 *   padding?: number,
 *   align?: "center" | "top-right",
 * }} rect
 */
function drawFittedImage(ctx, image, { x, y, width, height, padding = 4, align = "center" }) {
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const scale = Math.min(innerW / image.width, innerH / image.height);
  const drawW = Math.round(image.width * scale);
  const drawH = Math.round(image.height * scale);
  const drawX =
    align === "top-right"
      ? x + width - padding - drawW
      : x + padding + Math.round((innerW - drawW) / 2);
  const drawY =
    align === "top-right" ? y + padding : y + padding + Math.round((innerH - drawH) / 2);
  ctx.drawImage(image, drawX, drawY, drawW, drawH);
}

const LABEL_WIDTH_MM = 57.15;
const LABEL_HEIGHT_MM = 31.75;
const TEXT_WIDTH_RATIO = 2 / 3;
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
export async function buildShelfLabel(name, barcode, amount) {
  registerOutfit();
  const logo = await getLogo();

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
  const textColumnWidth = Math.round(width * TEXT_WIDTH_RATIO);
  const logoAreaX = textColumnWidth;
  const logoAreaWidth = width - textColumnWidth;

  drawMultilineText(ctx, name, {
    font: `"${OUTFIT_FAMILY}"`,
    weight: "600",
    rect: {
      x: 10,
      y: 10,
      width: textColumnWidth - 20,
      height: nameAreaHeight - 40,
    },
    lineHeight: 1.1,
    minFontSize: NAME_MIN_FONT_SIZE,
    maxFontSize: NAME_MAX_FONT_SIZE,
    fillStyle: "#000000",
  });

  drawFittedImage(ctx, logo, {
    x: logoAreaX,
    y: 0,
    width: logoAreaWidth,
    height: nameAreaHeight,
    padding: 6,
    align: "top-right",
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
