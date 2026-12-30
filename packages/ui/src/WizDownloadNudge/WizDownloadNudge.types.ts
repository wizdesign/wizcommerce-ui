import type { HTMLAttributes } from "react";

export type WizDownloadNudgeState = "downloading" | "success" | "error";

/** Why the nudge asked to close. */
export type WizDownloadNudgeCloseReason = "timeout" | "dismiss";

export interface WizDownloadNudgeProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Figma `State`. downloading shows a progress bar; success offers Open file; error offers
   * Retry download. Change it in place on the same nudge; don't add a new one per state.
   */
  state?: WizDownloadNudgeState;
  /** Figma `File name`: the real name, with its extension. Long names wrap. */
  fileName: string;
  /** Downloading: how much is done, 0–100. */
  progress?: number;
  /**
   * Figma `Action`: Open file on success, Retry download on error. Leave it out to hide the
   * button (the file must still be reachable from the exports list).
   */
  onAction?: () => void;
  /** The action's label. Default "Open file" on success, "Retry download" on error. */
  actionLabel?: string;
  /**
   * Figma `Dismissible`: shows the close button (named "Dismiss"). Called with "dismiss" from
   * it, and "timeout" when Success hides itself.
   */
  onClose?: (reason: WizDownloadNudgeCloseReason) => void;
  /**
   * Success hides after this many ms (default 8000), pausing while hovered or focused and
   * restarting the full time after. null keeps it. Downloading and Error never hide by
   * themselves (WCAG 2.2.1).
   */
  autoHideDuration?: number | null;
  /** The title, fixed per state in Figma: "Downloading export…", "Download complete", "Download failed". */
  title?: string;
}
