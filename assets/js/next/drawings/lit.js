/* Shared drawing: a ball as it looks from somewhere, with its lit and its dark part. With `moon` it has the Moon's surface, and
   needs moon-map.js. */
"use strict";
(() => {
  const TAU = Math.PI * 2;

  /* ---------------------------------------------------------------- the Moon's surface, turned any way */

  /** The size every face is worked out at, in px. It is as sharp as the map, and each picture scales it down to what it needs. */
  const SIZE = 480;
  /** The faces that were worked out last: a Challenge shows a few at once. A turn of less than 0.1° shows nothing new. @type {Map<number, HTMLCanvasElement>} */
  const faces = new Map(), KEEP = 8, FINE = 3600 / TAU;
  /** The map's pixels, and for every pixel of a face the row of the map it shows and how far round from the middle it lies.
   *  @type {{ map: Uint8ClampedArray, wide: number, row: Int32Array, across: Float32Array } | null} */
  let ground = null;

  function survey() {
    const map = Next._.photo(Next._.moonMap);
    if (!map) return null;
    const wide = map.naturalWidth, high = map.naturalHeight, ctx = Object.assign(document.createElement("canvas"), { width: wide, height: high }).getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(map, 0, 0);
    const row = new Int32Array(SIZE * SIZE).fill(-1), across = new Float32Array(SIZE * SIZE), R = SIZE / 2;
    for (let j = 0, i = 0; j < SIZE; j++) for (let k = 0; k < SIZE; k++, i++) {
      const x = (k + 0.5) / R - 1, y = 1 - (j + 0.5) / R, z2 = 1 - x * x - y * y;
      // a little past the edge as well, so that the round clip never shows an empty pixel
      if (z2 < -0.03) continue;
      row[i] = Math.min(high - 1, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI) * high));
      across[i] = Math.atan2(x, Math.sqrt(Math.max(0, z2))) / TAU * wide;
    }
    // the map is pale and even. Seen from far away the Moon has more contrast: its plains are darker than its highlands
    const pixels = ctx.getImageData(0, 0, wide, high).data, tone = Uint8ClampedArray.from({ length: 256 }, (_, c) => 285 * (c / 255) ** 1.75);
    for (let i = 0; i < pixels.length; i++) if (i % 4 < 3) pixels[i] = tone[pixels[i]];
    return ground = { map: pixels, wide, row, across };
  }

  /** The Moon with the place that lies `west` of the near side's middle in the middle. North is up. Null until the map has loaded.
   *  @param {number} west in radians */
  function face(west) {
    const key = Next.mod(Math.round(west * FINE), 3600), had = faces.get(key);
    if (had) { faces.delete(key); faces.set(key, had); return had; }        // the last one used goes last
    const g = ground ?? survey();
    if (!g) return null;
    const { map, wide, row, across } = g;
    // the oldest canvas is used again, so a running clock doesn't make a new one in every frame
    const old = faces.size >= KEEP ? [...faces][0] : null, canvas = old ? old[1] : Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
    if (old) faces.delete(old[0]);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const image = ctx.createImageData(SIZE, SIZE), to = image.data, middle = wide * (1.5 - key / 3600);
    for (let i = 0, p = 0; i < row.length; i++, p += 4) {
      if (row[i] < 0) continue;
      const at = middle + across[i], left = Math.floor(at), part = at - left, line = row[i] * wide, a = (line + left % wide) * 4, b = (line + (left + 1) % wide) * 4;
      for (let c = 0; c < 3; c++) to[p + c] = map[a + c] + (map[b + c] - map[a + c]) * part;
      to[p + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    faces.set(key, canvas);
    return canvas;
  }

  /* ---------------------------------------------------------------- the ball */

  /** The edge of the dark is a narrow soft band, this wide to each side. It is drawn in steps. */
  const SOFT = 2 / 180 * Math.PI, STEPS = 5;

  Next.draw.lit = ({ ctx }, x, y, r, { angle, moon, dark = 0.78 }) => {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.fillStyle = "#e3e7f0"; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    const surface = moon === undefined ? null : face(moon);
    ctx.imageSmoothingQuality = "high";
    if (surface) ctx.drawImage(surface, x - r, y - r, 2 * r, 2 * r);
    // 0 is full and π is new. The dark lies on the left while `angle` is on the learner's right-hand side of the Moon
    const a = Next.mod(-angle, TAU), left = a < Math.PI, far = left ? a : TAU - a;
    ctx.fillStyle = `rgba(4,7,16,${1 - (1 - dark) ** (1 / STEPS)})`;
    for (let i = 0; i < STEPS; i++) {
      const q = (r + 1) * Math.cos(Math.max(0, Math.min(Math.PI, far + (i / (STEPS - 1) * 2 - 1) * SOFT)));
      ctx.beginPath();
      ctx.arc(x, y, r + 1, -Math.PI / 2, Math.PI / 2, left);
      ctx.ellipse(x, y, Math.abs(q), r + 1, 0, Math.PI / 2, -Math.PI / 2, left !== q > 0);
      ctx.fill();
    }
    ctx.restore();
  };
})();
