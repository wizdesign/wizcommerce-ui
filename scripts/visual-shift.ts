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
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (
        diff[i] !== DIFF_COLOR[0] ||
        diff[i + 1] !== DIFF_COLOR[1] ||
        diff[i + 2] !== DIFF_COLOR[2]
      )
        continue;
      if (
        radius > 0 &&
        inRange(story, figma, width, x, y, radius, slack) &&
        inRange(figma, story, width, x, y, radius, slack)
      ) {
        forgiven++;
        diff[i] = SHIFT_COLOR[0];
        diff[i + 1] = SHIFT_COLOR[1];
        diff[i + 2] = SHIFT_COLOR[2];
      } else remaining++;
    }
  }
  return { remaining, forgiven };
}
