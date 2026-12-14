"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Density } from "@wiz-design/tokens";

/** Figma's `Device` / `Layout` variant values, as they appear on component props. */
export type LayoutProp = "web" | "mobile";

const DensityContext = createContext<Density>("desktop");

export interface DensityProviderProps {
  /**
   * Which Figma Layout/Typography mode the subtree renders in. "desktop" is what Figma calls
   * Web; "mobile" is the Mobile variable mode.
   */
  density: Density;
  children?: ReactNode;
}

/** Sets the density (Figma variable mode) for everything inside it. */
export function DensityProvider({ density, children }: DensityProviderProps) {
  return <DensityContext.Provider value={density}>{children}</DensityContext.Provider>;
}

/**
 * The density a component should render at. A component's own `layout` / `device` prop wins
 * over the surrounding DensityProvider.
 */
export function useDensity(layout?: LayoutProp | Density): Density {
  const context = useContext(DensityContext);
  if (layout === undefined) return context;
  if (layout === "web") return "desktop";
  return layout;
}
