const LABELARY_BASE = "http://api.labelary.com/v1/printers";

/**
 * @param {number} dots
 * @param {number} [dpmm=8]
 * @returns {number}
 */
export function dotsToLabelInches(dots, dpmm = 8) {
  const inches = dots / (dpmm * 25.4);
  return Math.round(inches * 1000) / 1000;
}

/**
 * @param {string} zpl
 * @param {{ dpmm?: number, widthInches: number, heightInches: number, index?: number }} options
 * @returns {Promise<Buffer>}
 */
export async function renderZplToPng(zpl, options) {
  const { dpmm = 8, widthInches, heightInches, index = 0 } = options;
  const url = `${LABELARY_BASE}/${dpmm}dpmm/labels/${widthInches}x${heightInches}/${index}/`;

  const formData = new FormData();
  formData.append("file", new Blob([zpl], { type: "text/plain" }), "label.zpl");

  const response = await fetch(url, {
    method: "POST",
    headers: { Accept: "image/png" },
    body: formData,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Labelary ${response.status}: ${body}`);
  }

  return Buffer.from(await response.arrayBuffer());
}
