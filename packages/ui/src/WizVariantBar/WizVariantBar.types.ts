import type { HTMLAttributes, MouseEvent } from "react";

export interface WizVariantBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Figma `Count`: live progress from the product record, in the n/total pattern, e.g.
   * "1/3 variants added". It is announced politely when it changes.
   */
  count: string;
  /**
   * Figma `Layout`. web: a full-width bar with the link on the right. mobile: a compact pill where
   * the whole bar is the button. Switch to mobile under ~360 px. Default web.
   */
  layout?: "web" | "mobile";
  /**
   * Figma `Status`. complete: a check and `completeLabel`, no link. Show it briefly when the last
   * variant is saved, then remove the bar. Default in-progress.
   */
  status?: "in-progress" | "complete";
  /** The text shown when complete. Default "All variants added". */
  completeLabel?: string;
  /** Figma `Link label`: names where the link goes. Default "Add variants". */
  linkLabel?: string;
  /** Figma `Show link`: turn off when the variant table is already on screen. Default true. */
  showLink?: boolean;
  /** Where the link (web) or the whole bar (mobile) goes. Renders an `<a>`. */
  href?: string;
  /** Called when the link (web) or the whole bar (mobile) is pressed. Renders a `<button>` without `href`. */
  onAddVariants?: (event: MouseEvent<HTMLElement>) => void;
}
