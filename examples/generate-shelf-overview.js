import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildShelfLabel, formatPrice } from "./lib/build-shelf-label.js";
import { writeOverview } from "./lib/compose-overview.js";
import { writeLabelOutputs } from "./lib/output.js";
import {
  SAMPLE_LABELS,
  RANDOM_PRODUCTS,
  eanForIndex,
  slugForProduct,
} from "./lib/random-products.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = join(__dirname, "output");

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
  const canvas = buildShelfLabel(name, ean, price);
  const result = await writeLabelOutputs(canvas, `shelf-57x32-${slug}`);
  pngPaths.push(result.pngPath);

  console.log(
    `[${String(index + 1).padStart(2, "0")}/${allProducts.length}] ${name} — ${formatPrice(price)} → ${result.pngPath}`,
  );
}

const overviewPath = join(outputDir, "shelf-overview.png");
await writeOverview(pngPaths, overviewPath, { columns: 6, gap: 12, padding: 20 });

console.log(`\nOverview (${pngPaths.length} labels): ${overviewPath}`);
