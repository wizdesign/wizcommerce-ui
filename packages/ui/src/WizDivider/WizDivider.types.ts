import type { HTMLAttributes } from "react";

export interface WizDividerProps extends HTMLAttributes<HTMLHRElement> {
  /** Figma `Orientation`. Horizontal fills the width, Vertical fills the height. */
  orientation?: "horizontal" | "vertical";
  /**
   * True (default): the line is only visual and hidden from screen readers.
   * False: it marks a real break between groups and is announced as a separator.
   */
  decorative?: boolean;
}
