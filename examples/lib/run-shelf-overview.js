import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildShelfLabel, formatPrice } from "./build-shelf-label.js";
import { writeOverview } from "./compose-overview.js";
import { writeLabelOutputs } from "./output.js";
import {
  SAMPLE_LABELS,
  RANDOM_PRODUCTS,
  eanForIndex,
  slugForProduct,
} from "./random-products.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = join(__dirname, "..", "output");

/**
 * @param {{
 *   rotate90?: boolean,
 *   basenamePrefix?: string,
 *   overviewFilename?: string,
 * }} [options]
 */
export async function runShelfOverview(options = {}) {
  const {
    rotate90 = false,
    basenamePrefix = "shelf-57x32",
    overviewFilename = "shelf-overview.png",
  } = options;

  const allProducts = [
    ...SAMPLE_LABELS.map((item, index) => ({ ...item, index })),
    ...RANDOM_PRODUCTS.map((item, index) => ({
      ...item,
      index: index + SAMPLE_LABELS.length,
    })),
  ];

  /** @type {string[]} */
  const pngPaths = [];

  for (const { name, price, index } of allProducts) {
    const ean = eanForIndex(index);
    const slug = slugForProduct(name, index);
    const canvas = await buildShelfLabel(name, ean, price);
    const result = await writeLabelOutputs(canvas, `${basenamePrefix}-${slug}`, {
      rotate90,
    });
    pngPaths.push(result.pngPath);

    console.log(
      `[${String(index + 1).padStart(2, "0")}/${allProducts.length}] ${name} — ${formatPrice(price)} → ${result.pngPath}`,
    );
  }

  const overviewPath = join(outputDir, overviewFilename);
  await writeOverview(pngPaths, overviewPath, { columns: 6, gap: 12, padding: 20 });

  console.log(`\nOverview (${pngPaths.length} labels): ${overviewPath}`);
}
