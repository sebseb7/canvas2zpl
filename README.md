# canvas2zpl

Convert a [node-canvas](https://github.com/Automattic/node-canvas) bitmap to [Zebra ZPL](https://www.zebra.com/us/en/support-downloads/knowledge-articles/zpl-commands.html) for label printers.

## Install

```bash
npm install canvas2zpl canvas
```

`canvas` is a peer dependency — install it alongside this package.

## Usage

```js
import { createCanvas } from "canvas";
import { canvasToZpl } from "canvas2zpl";

const canvas = createCanvas(200, 100);
const ctx = canvas.getContext("2d");

ctx.fillStyle = "white";
ctx.fillRect(0, 0, 200, 100);
ctx.fillStyle = "black";
ctx.font = "24px sans-serif";
ctx.fillText("Hello Zebra", 10, 50);

const zpl = canvasToZpl(canvas, {
  labelWidth: 400,
  labelLength: 200,
});

console.log(zpl);
```

Send the ZPL string to a Zebra printer (typically TCP port 9100) or preview it with [Labelary](https://labelary.com/viewer.html).

## Examples

Shelf labels (57.15 × 31.75 mm @ 203 dpi) with product name, EAN-13 barcode, and price pill — generated from the `examples/` scripts:

![Shelf label overview](examples/shelf-overview.png)

```bash
npm run example:shelf-overview   # 33 labels + overview image
npm run example:price            # 30 × 15 mm price-only labels
npm run example:shelf            # 3 sample shelf labels
```

## API

### `canvasToZpl(canvas, options?)`

Returns a complete label (`^XA` … `^XZ`) with a single `^GF` graphic field.

| Option | Default | Description |
|--------|---------|-------------|
| `x`, `y` | `0` | Field origin in dots |
| `threshold` | `128` | Grayscale cutoff (0–255) |
| `wrapLabel` | `true` | Wrap in `^XA` / `^XZ` |
| `labelWidth` | — | Sets `^PW` when provided |
| `labelLength` | — | Sets `^LL` when provided |
| `printRate` | `"2,2,2"` | Sets `^PR` for slower, higher-quality print; `false` to omit |

### `canvasToGraphicField(canvas, options?)`

Same conversion, but returns only `^FO…^GFA…^FS` without label wrappers.

### Lower-level helpers

- `canvasToMonochrome(canvas, { threshold })` — raster to 1bpp rows
- `imageDataToMonochrome(imageData, { threshold })`
- `packGraphicField(rows, width, height)` — build `^GFA` hex payload
- `formatGraphicField(packed)` — format the `^GFA` command

## License

MIT
