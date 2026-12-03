import type { HTMLAttributes } from "react";

export interface WizWaveformProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Input levels 0–1, oldest first. Each maps to a 2–22 px bar; the newest is on the right. */
  levels: readonly number[];
  /** Figma `State`: live (secondary/main) or paused (border/strong). Default live. */
  state?: "live" | "paused";
}
