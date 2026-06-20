import { mmToDots } from "./lib/dpi.js";
import { registerOutfit } from "./lib/font.js";
import {
  formatPrice,
  drawFittedPricePill,
  PRICE_PILL_DEFAULTS,
} from "./lib/price-pill.js";
import { createLabelCanvas, writeLabelOutputs } from "./lib/output.js";

const LABEL_WIDTH_MM = 30;
const LABEL_HEIGHT_MM = 15;

const SAMPLE_PRICES = ["999.99", "0.99", "99.99"];

/**
 * @param {number | string} amount
 */
function buildPriceLabel(amount) {
  registerOutfit();

  const width = mmToDots(LABEL_WIDTH_MM);
  const height = mmToDots(LABEL_HEIGHT_MM);
  const canvas = createLabelCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const margin = PRICE_PILL_DEFAULTS.outerPadding;
  const priceText = formatPrice(amount);

  drawFittedPricePill(ctx, priceText, {
    x: margin,
    y: margin,
    maxWidth: width - margin * 2,
    maxHeight: height - margin * 2,
    paddingX: PRICE_PILL_DEFAULTS.paddingX,
    paddingY: PRICE_PILL_DEFAULTS.paddingY,
    maxFontSize: PRICE_PILL_DEFAULTS.maxFontSize,
    fillWidth: PRICE_PILL_DEFAULTS.fillWidth,
    fillHeight: PRICE_PILL_DEFAULTS.fillHeight,
  });

  return canvas;
}
const prices = process.argv.slice(2).length > 0
  ? process.argv.slice(2)
  : SAMPLE_PRICES;

for (const amount of prices) {
  const slug = amount.replace(".", "-");
  const canvas = buildPriceLabel(amount);
  const result = await writeLabelOutputs(canvas, `price-30x15-${slug}`);

  console.log(
    `Wrote ${result.zplPath} (${result.widthDots}x${result.heightDots} dots, ${result.widthMm}x${result.heightMm} mm) — ${formatPrice(amount)}`,
  );
}
