import type { HTMLAttributes, ReactNode } from "react";
import type { PopperPlacementType } from "@mui/material/Popper";

export interface WizCoachmarkProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Figma `Type`. tip (default): a tour step with a title, body, step count, Dismiss and Got it.
   * source: one caption line saying where a number comes from.
   */
  type?: "tip" | "source";
  /** Figma `Title` (tip): what to try, in a few words. Names the dialog. */
  title?: ReactNode;
  /** Figma `Body` (tip): one sentence on how. */
  body?: ReactNode;
  /** Figma `Meta` (tip): this step's number. Shown as "1 / 3", read as "Step 1 of 3". */
  step?: number;
  /** How many steps the tour has. Keep tours to three. */
  steps?: number;
  /** Got it: the next step, or close on the last. Required for tip. */
  onNext?: () => void;
  /** Dismiss, and Escape: end the tour. Required for tip. */
  onDismiss?: () => void;
  /** Default "Got it". */
  nextLabel?: string;
  /** Default "Dismiss". */
  dismissLabel?: string;
  /** Figma `Source` (source): the report and when it synced. */
  source?: ReactNode;
  /**
   * The control or number the coachmark explains. With it, the coachmark floats 8 px from it on
   * the side with the most room (no arrow). A tip moves focus to Got it when it opens and back
   * here when it closes; a source label is tied to it with aria-describedby. Without it, the
   * coachmark renders in place.
   */
  anchorEl?: HTMLElement | null;
  /** With anchorEl: whether it shows. Default true. */
  open?: boolean;
  /** With anchorEl: the preferred side; it flips when there's no room. Default "bottom". */
  placement?: PopperPlacementType;
  /** With anchorEl: render in place instead of in a portal. */
  disablePortal?: boolean;
}
