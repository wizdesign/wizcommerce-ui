import type { HTMLAttributes, ReactNode } from "react";

export type WizAgentStatusBannerState = "success" | "warning" | "error";

export interface WizAgentStatusBannerAction {
  /** Names the outcome: "Turn on agent", "View 6 failed". Never "Click here". */
  label: string;
  onClick: () => void;
}

export interface WizAgentStatusBannerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  /**
   * Figma `State`: the tint, border and status mark. Success: an agent is working or done.
   * Warning: paused or partly done. Error: blocked. Default success.
   */
  state?: WizAgentStatusBannerState;
  /** Figma `Platform`. Web: the action sits on the right. Mobile: it moves under the text. */
  platform?: "web" | "mobile";
  /**
   * Figma `Title`: what the agent is doing, or what happened, in plain words. It carries the
   * state for screen readers; the colours only back it up.
   */
  title: ReactNode;
  /** Figma `Body` (`Show body` when set): one line on what happens next, or what to do. */
  body?: ReactNode;
  /** Figma `Icon`: the status mark. Default true; keep it on. */
  icon?: boolean;
  /** Figma `CTA`: a WizButton Tertiary sm, the only thing in the tab order. */
  action?: WizAgentStatusBannerAction;
  /**
   * Default "status" (a polite update). Pass "alert" only when the banner appears because
   * something just failed. Change `title` and `body` in place instead of swapping banners, so
   * the new state is announced once.
   */
  role?: "status" | "alert";
}
