/**
 * Sub-pixel horizontal shift tolerance for the Figma visual diff.
 *
 * Figma rounds auto-width text up to whole pixels (a label the browser lays out at 88.12 px is
 * 89 px in Figma), so everything after it sits a fraction of a pixel further right. pixelmatch
 * reports those edges as differing even though nothing is wrong. This pass takes pixelmatch's
 * differing pixels and forgives the ones explained by a horizontal shift of at most `radius`
 * device pixels:
 *
 * - the story pixel lies within the colour range of the Figma pixels up to `radius` either side
 *   on the same row, AND
 * - the Figma pixel lies within the colour range of the story pixels up to `radius` either side.
 *
 * A fractional shift blends neighbours, so its colour sits between them: hence a range, not an
 * exact neighbour match. Checking both directions keeps real differences counted: a missing or
 * extra thin line fails the second check (its colour appears nowhere in the other image's row),
 * a colour change fails both, and a shift bigger than `radius` leaves the edge pixels outside the
 * range. Vertical shifts are never forgiven.
 *
 * Whole-pixel shifts are never forgiven either. A padding, gap or border that's 1 CSS px off moves
 * content by exactly 2 device pixels, which the range test alone would explain. So differing
 * pixels are grouped into runs along each row, and each run's best-fitting shift is measured in
 * quarter device pixels; a run that fits a whole CSS px (2 device px) best stays counted. Figma's
 * text rounding always moves content by a fraction (a label at 88.12 px drawn at 89 shifts what
 * follows by 1.76 device px), so it is still forgiven.
 */

/** RGBA pixels, row-major, 4 bytes each (what pngjs and pixelmatch use). */
type Pixels = Uint8Array | Buffer;

/** pixelmatch's colour for a differing pixel in its diff output. */
export const DIFF_COLOR: [number, number, number] = [255, 0, 0];
/** Colour this pass paints a forgiven pixel in the diff image. */
export const SHIFT_COLOR: [number, number, number] = [255, 160, 0];

/** Is pixel `i` of `img` (each channel) within `slack` of the range of `ref`'s row window? */
function inRange(
  img: Pixels,
  ref: Pixels,
  width: number,
  x: number,
  y: number,
  radius: number,
  slack: number,
): boolean {
  const i = (y * width + x) * 4;
  const from = Math.max(0, x - radius);
  const to = Math.min(width - 1, x + radius);
  for (let c = 0; c < 3; c++) {
    let lo = 255;
    let hi = 0;
    for (let xx = from; xx <= to; xx++) {
      const v = ref[(y * width + xx) * 4 + c]!;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    const v = img[i + c]!;
    if (v < lo - slack || v > hi + slack) return false;
  }
  return true;
}

/** Linear sample of `img`'s channel `c` at fractional column `x` on row `y` (edge-clamped). */
function sample(img: Pixels, width: number, x: number, y: number, c: number): number {
  const xc = Math.min(width - 1, Math.max(0, x));
  const x0 = Math.floor(xc);
  const x1 = Math.min(width - 1, x0 + 1);
  const t = xc - x0;
  return img[(y * width + x0) * 4 + c]! * (1 - t) + img[(y * width + x1) * 4 + c]! * t;
}

/**
 * The horizontal shift (device px, quarter steps, within ±`max`) that best maps `figma` onto
 * `story` over columns `from`…`to` of row `y`. Ties go to the smaller shift.
 */
export function bestShift(
  figma: Pixels,
  story: Pixels,
  width: number,
  y: number,
  from: number,
  to: number,
  max: number,
): number {
  let best = 0;
  let bestErr = Infinity;
  for (let q = 0; q <= max * 4; q++) {
    for (const d of q === 0 ? [0] : [q / 4, -q / 4]) {
      let err = 0;
      for (let x = from; x <= to; x++)
        for (let c = 0; c < 3; c++)
          err += Math.abs(story[(y * width + x) * 4 + c]! - sample(figma, width, x - d, y, c));
      if (err < bestErr - 1e-6) {
        bestErr = err;
        best = d;
      }
    }
  }
  return best;
}

/** Device pixels per CSS px in the exports and screenshots: a shift this size is a real error. */
export const WHOLE_PX = 2;

export interface ShiftResult {
  /** Differing pixels a ≤ radius horizontal shift doesn't explain. */
  remaining: number;
  /** Differing pixels the shift explains. */
  forgiven: number;
}

/**
 * Re-checks pixelmatch's differing pixels (those painted `DIFF_COLOR` in `diff`) and repaints the
 * ones a small horizontal shift explains as `SHIFT_COLOR`. `figma` and `story` must be flattened
 * (opaque) and the same size. `radius` 0 forgives nothing.
 */
export function forgiveHorizontalShift(
  figma: Pixels,
  story: Pixels,
  diff: Pixels,
  width: number,
  height: number,
  radius: number,
  slack: number,
): ShiftResult {
  let remaining = 0;
  let forgiven = 0;
  const isDiff = (i: number) =>
    diff[i] === DIFF_COLOR[0] && diff[i + 1] === DIFF_COLOR[1] && diff[i + 2] === DIFF_COLOR[2];
  for (let y = 0; y < height; y++) {
    let x = 0;
    while (x < width) {
      if (!isDiff((y * width + x) * 4)) {
        x++;
        continue;
      }
      // A run of differing pixels, joined across gaps of up to `radius` + 2 px.
      const start = x;
      let end = x;
      for (let xx = x + 1; xx < width && xx <= end + radius + 2; xx++)
        if (isDiff((y * width + xx) * 4)) end = xx;
      x = end + 1;
      const pad = radius + 1;
      const shiftOk =
        radius > 0 &&
        Math.abs(
          bestShift(
            figma,
            story,
            width,
            y,
            Math.max(0, start - pad),
            Math.min(width - 1, end + pad),
            radius,
          ),
        ) < WHOLE_PX;
      for (let xx = start; xx <= end; xx++) {
        const i = (y * width + xx) * 4;
        if (!isDiff(i)) continue;
        if (
          shiftOk &&
          inRange(story, figma, width, xx, y, radius, slack) &&
          inRange(figma, story, width, xx, y, radius, slack)
        ) {
          forgiven++;
          diff[i] = SHIFT_COLOR[0];
          diff[i + 1] = SHIFT_COLOR[1];
          diff[i + 2] = SHIFT_COLOR[2];
        } else remaining++;
      }
    }
  }
  return { remaining, forgiven };
}
