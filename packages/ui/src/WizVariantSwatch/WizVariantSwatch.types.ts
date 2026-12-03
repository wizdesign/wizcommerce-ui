import type { ButtonHTMLAttributes } from "react";

export interface WizVariantSwatchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Content`: a photo, a colour tile, or text (e.g. a size). */
  content: "image" | "color" | "text";
  /** Figma `Label text`: the option name. Always the swatch's accessible name, even when hidden. */
  label: string;
  /** Figma `Label`: shows the name under image / colour swatches, the caption under text ones. Default true. */
  showLabel?: boolean;
  /** Figma `Caption`: the small text under a text swatch. */
  caption?: string;
  /** The photo for content="image". */
  src?: string;
  /** The product colour for content="color" (any CSS colour). */
  swatch?: string;
  /** Figma `Size`: image / colour tiles 40, 60, 80 px. Default md. */
  size?: "sm" | "md" | "lg";
  /** Figma State=Selected: aria-checked (role="radio" in a role="radiogroup"). */
  selected?: boolean;
  /** Figma State=Unavailable: struck through, aria-disabled, "sold out" in the name. Still focusable. */
  unavailable?: boolean;
}
