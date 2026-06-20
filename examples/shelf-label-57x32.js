import { buildShelfLabel, formatPrice } from "./lib/build-shelf-label.js";
import { writeLabelOutputs } from "./lib/output.js";
import { eanForIndex } from "./lib/random-products.js";

const SAMPLE_LABELS = [
  { name: "Milk", price: "0.99", slug: "short-0-99" },
  { name: "Organic Almond Butter 500g", price: "99.99", slug: "normal-99-99" },
  {
    name: "Extra Virgin Cold Pressed Organic Mediterranean Olive Oil 750ml",
    price: "999.99",
    slug: "long-999-99",
  },
];

const articleName = process.argv[2];
const ean = process.argv[3] ?? eanForIndex(1);
const customPrice = process.argv[4];

const labels =
  articleName && customPrice
    ? [{ name: articleName, price: customPrice, slug: customPrice.replace(".", "-") }]
    : SAMPLE_LABELS;

for (const { name, price, slug } of labels) {
  const barcode = articleName && customPrice ? ean : eanForIndex(SAMPLE_LABELS.findIndex((s) => s.slug === slug));
  const canvas = await buildShelfLabel(name, barcode, price);
  const result = await writeLabelOutputs(canvas, `shelf-57x32-${slug}`);

  console.log(`Article: ${name}`);
  console.log(`EAN-13:  ${barcode}`);
  console.log(`Price:   ${formatPrice(price)}`);
  console.log(
    `Wrote ${result.zplPath} (${result.widthDots}x${result.heightDots} dots, ${result.widthMm}x${result.heightMm} mm)`,
  );
}
