import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { registerFont } from "canvas";

const __dirname = dirname(fileURLToPath(import.meta.url));
const fontPath = join(__dirname, "..", "fonts", "Outfit-SemiBold.ttf");

let registered = false;

export const OUTFIT_FAMILY = "Outfit SemiBold";

export function registerOutfit() {
  if (registered) {
    return;
  }

  registerFont(fontPath, { family: OUTFIT_FAMILY, weight: "normal" });
  registered = true;
}

/**
 * @param {number} size
 * @returns {string}
 */
export function outfitFont(size) {
  return `${size}px "${OUTFIT_FAMILY}"`;
}
