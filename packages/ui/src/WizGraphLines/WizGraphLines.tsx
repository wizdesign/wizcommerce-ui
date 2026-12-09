"use client";

import { forwardRef } from "react";
import { useTheme } from "@mui/material/styles";
import { color } from "../theme";
import type { PaletteToken } from "../theme";
import { graphPaths } from "./paths.generated";
import type { WizGraphLinesProps } from "./WizGraphLines.types";

const TONE: Record<NonNullable<WizGraphLinesProps["tone"]>, PaletteToken> = {
  accent: "primary/main",
  neutral: "icon/secondary",
  positive: "icon/success",
  negative: "icon/error",
};

/**
 * A small preset sparkline (88 × 26) for stat cards. Decorative: the number and its change
 * next to it carry the meaning, so it's hidden from screen readers.
 */
export const WizGraphLines = forwardRef<SVGSVGElement, WizGraphLinesProps>(
  function WizGraphLines({ trend = "up", tone = "accent", ...rest }, ref) {
    const theme = useTheme();
    const p = graphPaths[trend] ?? graphPaths.up;
    return (
      <svg
        ref={ref}
        width={88}
        height={26}
        viewBox="0 0 88 26"
        fill="none"
        aria-hidden
        {...rest}
      >
        <path
          d={p.d}
          transform={`translate(${p.x} ${p.y})`}
          stroke={color(theme, TONE[tone] ?? TONE.accent)}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  },
);
