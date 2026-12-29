import type { HTMLAttributes } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

export type WizToastType = "error" | "success";

/** Why the toast asked to close. */
export type WizToastCloseReason = "timeout" | "dismiss" | "escape";

export interface WizToastAction {
  /** One plain verb: "Retry" for an error, "Undo" for a success. */
  label: string;
  onClick: () => void;
  /** Defaults to rotate for an error and arrow-back-up for a success, as in Figma. */
  icon?: WizIconComponent;
}

export interface WizToastProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "role" | "onClose"
> {
  /**
   * Figma `Type`. error shows alert-circle and is announced at once (role="alert");
   * success shows check and is announced politely (role="status"). Same colours. Default error.
   */
  type?: WizToastType;
  /**
   * Figma `Platform`. web hugs the message (it wraps at 400 px); mobile fills its container
   * (343 px on a 375 px screen with 16 px margins) and puts the action under the message.
   * Default web.
   */
  platform?: "web" | "mobile";
  /** Figma `Message`: what happened, in one short sentence. Name the thing; skip codes. */
  message: string;
  /**
   * Figma `Action`: at most one, Retry or Undo. The toast goes away, so the same action must
   * also be possible elsewhere (from the item itself).
   */
  action?: WizToastAction;
  /**
   * Figma `Dismissible`: shows the close button (needs `onClose`). Turn it off for short
   * confirmations that time out. Default true.
   */
  dismissible?: boolean;
  /** The close button's name. Default "Dismiss". */
  dismissLabel?: string;
  /**
   * Called when the toast should go: its time ran out, close was pressed, or Escape was pressed
   * while focus was inside it. Keep the toast in state and remove it here. Without `onClose`
   * the toast never times out and shows no close button.
   */
  onClose?: (reason: WizToastCloseReason) => void;
  /**
   * How long it stays, in ms; `null` keeps it until dismissed. The timer pauses while the toast
   * is hovered or has focus. Default 6000, or 10000 with an action (WCAG 2.2.1).
   */
  autoHideDuration?: number | null;
}
