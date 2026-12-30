import type { HTMLAttributes, ImgHTMLAttributes } from "react";

/** Figma `Type`: where the image is used, which fixes its size. */
export type WizImageType =
  "thumbnail" | "row" | "category-card" | "card" | "wizpilot-card" | "main";

export interface WizImageProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The image URL. With none, or if it fails to load, the empty state shows. */
  src?: string;
  /**
   * Required. The product name; `""` when the name is written next to the image, so it isn't
   * read twice; the brand name for a logo.
   */
  alt: string;
  /**
   * Figma `Type`: thumbnail 56 × 56, row 88 × 88 (default), category-card 168 × 140,
   * card 288 × 240, wizpilot-card 312 × 168, main 672 × 504.
   */
  type?: WizImageType;
  /** `cover` fills the frame and crops, for photos (default). `contain` fits it whole, for logos. */
  fit?: "cover" | "contain";
  /** Figma `Border`: a 1 px hairline inside edge, for light photos on a white page. */
  border?: boolean;
  /** Figma `Empty`: show the empty state even with a `src`. */
  empty?: boolean;
  /**
   * What screen readers hear for the empty state. Default "Image unavailable". Not announced
   * when `alt` is `""`: a decorative image stays silent with or without its picture.
   */
  emptyLabel?: string;
  /** Passed to the `<img>`, e.g. `loading="lazy"`, `srcSet`, `sizes`. */
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;
}
