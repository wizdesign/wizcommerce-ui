// Story helpers for the generated "Figma variants" stories. Not part of the public API.
import type { ReactElement, ReactNode } from "react";
import type { StoryObj } from "@storybook/react";
import type { Density } from "../theme";

/** Variant + text/boolean property values of one Figma variant, keyed by Figma property name. */
export type FigmaProps = Record<string, string | boolean>;

/** Forced CSS state for Figma's Hover / Pressed / Focus variants (storybook-addon-pseudo-states). */
export interface ForcedState {
  hover?: boolean;
  active?: boolean;
  focusVisible?: boolean;
}

export interface FigmaMapping {
  /** Renders the code component for one Figma variant. */
  render: (p: FigmaProps) => ReactElement;
  /** Which CSS state the variant shows, when it is a runtime state rather than a prop. */
  state?: (p: FigmaProps) => ForcedState | undefined;
  /** Density the variant is drawn at (e.g. Layout=Mobile). Default desktop. */
  density?: (p: FigmaProps) => Density | undefined;
}

/** Exactly the Figma frame size, so a size or position mismatch shows up in the pixel diff. */
export function FigmaFrame({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <div
      data-visual-target
      style={{
        width: w,
        height: h,
        display: "flex",
        alignItems: "flex-start",
        overflow: "visible",
      }}
    >
      {children}
    </div>
  );
}

export function figmaStory(
  mapping: FigmaMapping,
  props: FigmaProps,
  size: { w: number; h: number },
): StoryObj {
  const state = mapping.state?.(props);
  return {
    render: () => <FigmaFrame {...size}>{mapping.render(props)}</FigmaFrame>,
    parameters: {
      ...(state ? { pseudo: state } : {}),
      density: mapping.density?.(props) ?? "desktop",
    },
  };
}
