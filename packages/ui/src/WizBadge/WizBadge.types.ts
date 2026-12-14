import type { HTMLAttributes } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

export type WizBadgeColor =
  "green" | "red" | "yellow" | "purple" | "blue" | "neutral" | "orange" | "neutral-inverse";

export interface WizBadgeProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children" | "color"
> {
  /** Figma `Label`: one or two words that name the status. */
  label: string;
  /** Figma `Type`. Default filled. */
  type?: "filled" | "filled-indicator" | "outlined" | "inline";
  /**
   * Figma `Color`, by meaning: green success, red error, yellow warning, blue info.
   * neutral-inverse is for the filled type only. Default green.
   */
  color?: WizBadgeColor;
  /** Figma `Size`: sm 24 px, md 32 px (inline 16 / 18 px). Default sm. */
  size?: "sm" | "md";
  /** Figma `Shape`. Squared is for the filled type. Default rounded. */
  shape?: "rounded" | "squared";
  /** Figma `Dot Icon`: the status dot (not on the filled type). Default true. */
  showDotIcon?: boolean;
  /** Figma `Info Icon`. Default false. */
  showInfoIcon?: boolean;
  /** Figma `Icon`: the info icon's glyph, as a component. Default InfoSquareRoundedIcon. */
  icon?: WizIconComponent;
  /** Figma `Icon Position`: where the info icon sits; the dot takes the other end. Default trailing. */
  iconPosition?: "trailing" | "leading";
  /**
   * Text for a WizTooltip on the info icon. The badge then becomes focusable, shows the focus
   * ring and the tooltip describes it (doc 06). Turns `showInfoIcon` on.
   */
  infoTooltip?: string;
}
