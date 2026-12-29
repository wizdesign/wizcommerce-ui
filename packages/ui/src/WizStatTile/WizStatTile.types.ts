import type { HTMLAttributes } from "react";

/** Figma `Status`: sets the dot colour. Use the status colours as everywhere else. */
export type WizStatTileStatus = "success" | "warning" | "error";

export interface WizStatTileProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Figma `Label`: what's counted, in one or two words. One line, ends in "…". */
  label: string;
  /** Figma `Value`: the count, a whole number. Never truncates. Show 0, not a dash. */
  value: number | string;
  /** Figma `Status`. Default success. */
  status?: WizStatTileStatus;
}

export interface WizStatTileGroupProps extends HTMLAttributes<HTMLUListElement> {
  /** What the tiles split, for screen readers, e.g. "Orders by status". */
  label: string;
  /** Two to four WizStatTiles. */
  children: React.ReactNode;
}
