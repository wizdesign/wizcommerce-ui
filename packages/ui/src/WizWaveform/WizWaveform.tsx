"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, omitProps, space } from "../theme";
import type { WizWaveformProps } from "./WizWaveform.types";

const Row = styled("div", { shouldForwardProp: omitProps("paused") })<{ paused: boolean }>(
  ({ theme, paused }) => ({
    display: "flex",
    justifyContent: "flex-end", // newest bar stays on the right; old ones clip off the left
    alignItems: "center",
    gap: space(theme, "desktop", "component/xs"),
    width: "100%",
    height: 24,
    overflow: "hidden",
    "& > i": {
      flexShrink: 0,
      width: 2,
      borderRadius: corner(theme, "full"),
      background: color(theme, paused ? "border/strong" : "secondary/main"),
    },
  }),
);

/**
 * Live audio level bars for voice input. Decorative: the status text and timer next to it
 * say what's happening, so it's hidden from screen readers.
 */
export const WizWaveform = forwardRef<HTMLDivElement, WizWaveformProps>(function WizWaveform(
  { levels, state = "live", ...rest },
  ref,
) {
  return (
    <Row ref={ref} paused={state === "paused"} aria-hidden {...rest}>
      {levels.map((level, i) => (
        <i key={i} style={{ height: 2 + Math.min(1, Math.max(0, level)) * 20 }} />
      ))}
    </Row>
  );
});
