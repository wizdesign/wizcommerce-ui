// Story helpers for the generated "Figma variants" stories. Not part of the public API.
import type { ReactElement, ReactNode } from "react";
import type { StoryObj } from "@storybook/react-vite";
import type { Density } from "../theme";

/** Variant + text/boolean property values of one Figma variant, keyed by Figma property name. */
export type FigmaProps = Record<string, string | boolean>;

/** Forced CSS state for Figma's Hover / Pressed / Focus variants (storybook-addon-pseudo-states). */
export interface ForcedState {
  hover?: boolean;
  active?: boolean;
  focusVisible?: boolean;
  focusWithin?: boolean;
}

export interface FigmaMapping {
  /** Renders the code component for one Figma variant. */
  render: (p: FigmaProps) => ReactElement;
  /** Which CSS state the variant shows, when it is a runtime state rather than a prop. */
  state?: (p: FigmaProps) => ForcedState | undefined;
  /** Density the variant is drawn at (e.g. Layout=Mobile). Default desktop. */
  density?: (p: FigmaProps) => Density | undefined;
}

export interface FigmaSize {
  w: number;
  h: number;
  /** Room for drawing outside the frame (a focus ring), matching Figma's export bounds. */
  outset?: { left: number; top: number; right: number; bottom: number };
}

/** Exactly the Figma frame size, so a size or position mismatch shows up in the pixel diff. */
export function FigmaFrame({ w, h, outset, children }: FigmaSize & { children: ReactNode }) {
  const o = outset ?? { left: 0, top: 0, right: 0, bottom: 0 };
  // Chrome snaps a box's position to whole CSS pixels, so a half-pixel outset (Figma's export
  // of a centred stroke) is padded in whole pixels and the leftover moved with a transform.
  const fx = o.left - Math.floor(o.left);
  const fy = o.top - Math.floor(o.top);
  return (
    <div
      data-visual-target
      style={{
        width: "fit-content",
        padding: `${Math.floor(o.top)}px ${o.right + fx}px ${o.bottom + fy}px ${Math.floor(o.left)}px`,
      }}
    >
      <div
        style={{
          width: w,
          height: h,
          display: "flex",
          alignItems: "flex-start",
          transform: fx || fy ? `translate(${fx}px, ${fy}px)` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** One generated story: the mapped component in its Figma-sized frame, with any forced state. */
export function figmaStory(
  mapping: FigmaMapping,
  props: FigmaProps,
  size: FigmaSize,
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
