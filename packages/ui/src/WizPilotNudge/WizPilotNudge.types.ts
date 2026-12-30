import type { HTMLAttributes, ReactNode } from "react";

/** Figma `Type`: which nudge it is. */
export type WizPilotNudgeType = "insight" | "friction" | "query-strip" | "suggestions";

export interface WizPilotNudgePrompt {
  /** The question, as someone would type it ("Group by ship"). */
  label: string;
  /** Open WizPilot with this question filled in. */
  onClick?: () => void;
}

export interface WizPilotNudgeProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /**
   * Figma `Type`.
   * - `insight`: prompts about what's on screen (web).
   * - `friction`: one offer after someone repeats an action (web).
   * - `query-strip`: a label and common questions above a list or module (web or mobile).
   * - `suggestions`: starter prompts above the mobile keyboard or tab bar (mobile).
   */
  type?: WizPilotNudgeType;
  /** Figma `Device`. Only Query strip has both; Insight and Friction are web, Suggestions mobile. */
  device?: "web" | "mobile";
  /** The question WizPilot is offering to answer. On a web Query strip, the label ("WizPilot for Orders"). */
  title: ReactNode;
  /** One line of context. Not shown on a web Query strip. */
  body?: ReactNode;
  /** One to four prompts. The first is the main one. */
  prompts: WizPilotNudgePrompt[];
  /**
   * Called by the close control (Insight and Friction: a Dismiss button; Suggestions: the Close
   * tab). Leave it out to show none. Query strip has no close. Once dismissed, don't show the
   * nudge again that session.
   */
  onDismiss?: () => void;
  /** Accessible name of the Insight and Friction close button. Default "Dismiss". */
  dismissLabel?: string;
  /** Text on the Suggestions Close tab. Default "Close". */
  closeLabel?: string;
  /** Suggestions only: the menu label on the right ("Prompts"). Shown when `onMenuClick` is set. */
  menuLabel?: string;
  /** Suggestions only: opens the full prompt list. */
  onMenuClick?: () => void;
  /** Name of the region screen readers announce. Default "WizPilot suggestions". */
  "aria-label"?: string;
}
