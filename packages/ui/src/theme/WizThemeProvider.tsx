"use client";

import { useMemo, type ReactNode } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { createWizTheme } from "./theme";
import { DensityProvider } from "./density";
import type { ColorMode, Density } from "@wiz-design/tokens";

export interface WizThemeProviderProps {
  mode?: ColorMode;
  density?: Density;
  /** Adds MUI's CssBaseline (canvas background, body text colour). Default true. */
  baseline?: boolean;
  children?: ReactNode;
}

/** One provider for apps: MUI theme for the colour mode + density context. */
export function WizThemeProvider({
  mode = "light",
  density = "desktop",
  baseline = true,
  children,
}: WizThemeProviderProps) {
  const theme = useMemo(() => createWizTheme(mode), [mode]);
  return (
    <ThemeProvider theme={theme}>
      {baseline ? <CssBaseline /> : null}
      <DensityProvider density={density}>{children}</DensityProvider>
    </ThemeProvider>
  );
}
