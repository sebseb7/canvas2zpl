/**
 * @param {string} text
 * @returns {string[]}
 */
function wordsArray(text) {
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * @param {string} weight
 * @param {number} fontSize
 * @param {string} font
 */
function setFont(ctx, weight, fontSize, font) {
  const weightPrefix = weight ? `${weight} ` : "";
  ctx.font = `${weightPrefix}${fontSize}px ${font}`;
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} sample
 */
function measureInkHeight(ctx, sample) {
  const metrics = ctx.measureText(sample);
  const ascent = metrics.actualBoundingBoxAscent;
  const descent = metrics.actualBoundingBoxDescent;
  const emAscent = metrics.fontBoundingBoxAscent ?? ascent;
  const topTrim = Math.max(0, emAscent - ascent);
  return {
    ascent,
    descent,
    height: ascent + descent,
    topTrim,
  };
}

/**
 * @param {{ size: number, text: string, x: number, y: number }[]} lines
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} weight
 * @param {string} font
 * @param {number} lineHeight
 */
function measureBlockHeight(lines, ctx, weight, font, lineHeight) {
  if (lines.length === 0) {
    return 0;
  }

  const last = lines[lines.length - 1];
  setFont(ctx, weight, last.size, font);
  const { height } = measureInkHeight(ctx, last.text || "Ag");
  return last.y + height;
}

/**
 * @param {import('canvas').CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {{
 *   font?: string,
 *   weight?: string,
 *   stroke?: boolean,
 *   rect?: { x: number, y: number, width: number, height: number },
 *   lineHeight?: number,
 *   minFontSize?: number,
 *   maxFontSize?: number,
 *   fillStyle?: string,
 * }} [opts]
 * @returns {{ size: number, text: string, x: number, y: number }[]}
 */
export function drawMultilineText(ctx, text, opts = {}) {
  const options = {
    font: opts.font ?? "sans-serif",
    weight: opts.weight ?? "",
    stroke: opts.stroke ?? false,
    rect: opts.rect ?? {
      x: 0,
      y: 0,
      width: ctx.canvas.width,
      height: ctx.canvas.height,
    },
    lineHeight: opts.lineHeight ?? 1.1,
    minFontSize: opts.minFontSize ?? 30,
    maxFontSize: opts.maxFontSize ?? 100,
    fillStyle: opts.fillStyle ?? "#000000",
  };

  const words = wordsArray(text);
  /** @type {{ size: number, text: string, x: number, y: number }[]} */
  let lines = [];

  /** @type {{ size: number, text: string, x: number, y: number }[] | undefined} */
  let lastFittingLines;

  for (
    let fontSize = options.minFontSize;
    fontSize <= options.maxFontSize;
    fontSize++
  ) {
    const lineHeight = fontSize * options.lineHeight;
    setFont(ctx, options.weight, fontSize, options.font);

    const x = options.rect.x;
    let y = 0;
    lines = [];
    let line = "";
    let fail = false;

    for (const word of words) {
      if (ctx.measureText(word).width > options.rect.width) {
        fail = true;
      }

      const linePlus = `${line}${word} `;
      if (ctx.measureText(linePlus).width > options.rect.width && line) {
        lines.push({ size: fontSize, text: line.trim(), x, y });
        line = `${word} `;
        y += lineHeight;
      } else {
        line = linePlus;
      }
    }

    lines.push({ size: fontSize, text: line.trim(), x, y });

    const blockHeight = measureBlockHeight(
      lines,
      ctx,
      options.weight,
      options.font,
      lineHeight,
    );

    if (fail || blockHeight > options.rect.height) {
      break;
    }

    lastFittingLines = lines;
  }

  lines = lastFittingLines ?? lines;

  ctx.fillStyle = options.fillStyle;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  for (const line of lines) {
    setFont(ctx, options.weight, line.size, options.font);
    const { ascent, topTrim } = measureInkHeight(ctx, line.text || "Ag");
    const drawY = options.rect.y + line.y + ascent - topTrim;

    if (options.stroke) {
      ctx.strokeText(line.text, line.x, drawY);
    } else {
      ctx.fillText(line.text, line.x, drawY);
    }
  }

  return lines;
}
