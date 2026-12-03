import type { HTMLAttributes } from "react";

export interface WizTreeNodeProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onToggle"
> {
  /** Figma `Label`: the category name. Truncates with "…" so the count stays at the right edge. */
  label: string;
  /** Figma `Count`, e.g. "(1)". Shown when `showCount` is on (default true). */
  count?: string;
  /** Figma `Show count`. Default true. */
  showCount?: boolean;
  /** Figma `Depth`: 0, 1 or 2 (indent 0 / 16 / 32 px; aria-level is depth + 1). Default 0. */
  depth?: 0 | 1 | 2;
  /** Figma `HasChildren`: shows the expand toggle and sets aria-expanded. */
  hasChildren?: boolean;
  /** Figma `Expanded`: minus (true) / plus (false). */
  expanded?: boolean;
  /** Called when the toggle is clicked, or with Right / Left on the row. */
  onToggle?: (expanded: boolean) => void;
  /** The nested checkbox: true, false, or "mixed" (some children checked). */
  checked?: boolean | "mixed";
  /** Called when the row is checked or unchecked (click on the checkbox, or Space). */
  onCheckedChange?: (checked: boolean) => void;
  /** Figma State=Disabled. */
  disabled?: boolean;
}
