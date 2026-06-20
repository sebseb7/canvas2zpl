import { ean13CheckDigit } from "./ean13.js";

export const SAMPLE_LABELS = [
  { name: "Milk", price: "0.99" },
  { name: "Organic Almond Butter 500g", price: "99.99" },
  {
    name: "Extra Virgin Cold Pressed Organic Mediterranean Olive Oil 750ml",
    price: "999.99",
  },
];

export const RANDOM_PRODUCTS = [
  { name: "Eggs", price: "2.49" },
  { name: "Sourdough Loaf", price: "3.79" },
  { name: "Greek Yogurt Natural 450g", price: "1.89" },
  { name: "Bananas 1kg", price: "1.59" },
  { name: "Smoked Salmon 200g", price: "8.99" },
  { name: "Dark Chocolate 85% 100g", price: "2.29" },
  { name: "Sparkling Water 6x1.5L", price: "4.99" },
  { name: "Cheddar Mature 400g", price: "5.49" },
  { name: "Chicken Breast Fillets 600g", price: "7.99" },
  { name: "Basmati Rice 1kg", price: "3.29" },
  { name: "Frozen Berry Mix 500g", price: "4.49" },
  { name: "Hummus Classic 200g", price: "1.99" },
  { name: "Espresso Coffee Beans 1kg", price: "14.99" },
  { name: "Baby Spinach Washed 250g", price: "2.19" },
  { name: "Wholegrain Mustard 200ml", price: "2.79" },
  { name: "Prosecco DOC 75cl", price: "9.99" },
  { name: "Gluten Free Penne 500g", price: "2.89" },
  { name: "Avocado Ready to Eat", price: "1.29" },
  { name: "Granola Honey Crunch 750g", price: "6.49" },
  { name: "Tomato Passata 690g", price: "1.49" },
  { name: "Free Range Pork Sausages 400g", price: "4.29" },
  { name: "Coconut Milk Light 400ml", price: "1.19" },
  { name: "Manchego Cheese Wedge 200g", price: "5.99" },
  { name: "Sweet Potato 1kg", price: "2.39" },
  { name: "Herbal Shampoo Sensitive 400ml", price: "7.49" },
  { name: "Kitchen Roll 4 Pack", price: "3.99" },
  { name: "Fairtrade Ground Coffee Decaf 227g", price: "5.79" },
  { name: "Belgian Waffles 6 Pack", price: "3.49" },
  {
    name: "Artisan Sourdough Focaccia with Rosemary Sea Salt and Olive Oil 420g",
    price: "4.59",
  },
  { name: "Vitamin D3 Drops Family Size 30ml", price: "12.99" },
];

/**
 * @param {number} index
 * @returns {string}
 */
export function eanForIndex(index) {
  const base = String(400000000000 + index * 9_871_233).padStart(12, "0").slice(0, 12);
  return base + String(ean13CheckDigit(base));
}

/**
 * @param {string} name
 * @param {number} index
 */
export function slugForProduct(name, index) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return `${String(index).padStart(2, "0")}-${base}`;
}
