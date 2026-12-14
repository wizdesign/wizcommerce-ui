import type { CSSObject, Theme } from "@mui/material/styles";
import { createWizTheme, type WizTokens } from "./theme";
import { baseSpacing } from "@wiz-design/tokens";
import type {
  DelayToken,
  Density,
  DurationToken,
  EasingToken,
  ElevationToken,
  PaletteToken,
  RadiusToken,
  SpaceToken,
  TextStyleName,
} from "@wiz-design/tokens";

const px = (n: number) => `${n}px`;

// The only part of Node's `process` this file reads. App bundlers (Vite, Next.js, webpack) replace
// `process.env.NODE_ENV` at build time, as they do for MUI and React.
declare const process: { env: { NODE_ENV?: string } };

let fallback: WizTokens | undefined;
/**
 * The design tokens on a theme. Without a WizThemeProvider (MUI's default theme) components
 * still render, in the Light mode, rather than crash.
 */
export function wizTokens(theme: Theme): WizTokens {
  return theme.wiz ?? (fallback ??= createWizTheme("light").wiz);
}

/** A semantic colour, e.g. `color(theme, "background/surface")`. */
export function color(theme: Theme, token: PaletteToken): string {
  return wizTokens(theme).palette[token];
}

/** A spacing token for the density, e.g. `space(theme, density, "component/sm")` → "8px". */
export function space(theme: Theme, density: Density, token: SpaceToken): string {
  return px(wizTokens(theme).spacing[density][token]);
}

/** Same as `space` but the raw number, for arithmetic (e.g. subtracting a border). */
export function spaceValue(theme: Theme, density: Density, token: SpaceToken): number {
  return wizTokens(theme).spacing[density][token];
}

/**
 * Figma's `spacing/n` step in px (desktop), for app code: `sx={{ p: wizSpace(4) }}` is
 * spacing/4 = 16 px. `theme.spacing()` stays MUI's 8 px unit, so `p: 2` is still 16 px.
 * A step Figma doesn't have warns in development and falls back to n × 4 px.
 */
export function wizSpace(step: number): string {
  const value = baseSpacing.desktop[step];
  if (value === undefined) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `spacing/${step} isn't a Figma step (0–${baseSpacing.desktop.length - 1}); using ${step * 4}px`,
      );
    }
    return px(step * 4);
  }
  return px(value);
}

/** A corner radius token, e.g. `corner(theme, "md")` → "8px". */
export function corner(theme: Theme, token: RadiusToken, density: Density = "desktop"): string {
  return px(wizTokens(theme).radius[density][token]);
}

/** A Figma text style resolved for the density, ready to spread into a styled() object. */
export function textStyle(
  theme: Theme,
  style: TextStyleName,
  density: Density = "desktop",
): CSSObject {
  const s = wizTokens(theme).textStyles[style];
  const scale = wizTokens(theme).typeScale[density] as Record<string, number>;
  const size = scale[`size/${s.size}`];
  const leading = scale[`leading/${s.leading}`];
  const tracking = scale[`tracking/${s.tracking}`];
  if (size === undefined || leading === undefined || tracking === undefined)
    throw new Error(`Text style ${style} references a missing typography token`);
  return {
    fontFamily: wizTokens(theme).fontFamily[s.family],
    fontWeight: s.fontWeight,
    fontSize: px(size),
    lineHeight: px(leading),
    letterSpacing: px(tracking),
    textTransform: s.textTransform,
  };
}

/** An elevation effect style as a CSS box-shadow, e.g. `shadow(theme, "2")`. */
export function shadow(theme: Theme, level: ElevationToken): string {
  return wizTokens(theme).elevation[level].css;
}

export interface FocusRingOptions {
  /**
   * Corner radius of the ring. Figma draws it one step rounder than the component:
   * xs (2) for square and slightly rounded controls, full for pills.
   */
  radius?: RadiusToken;
}

/**
 * The design-system focus ring, shown for keyboard focus only: a 2 px `border/focus` ring with a
 * 2 px gap outside the component, as drawn in Figma (a ring 4 px outside the edge).
 * Uses ::before, so it adds `position: relative`.
 */
export function focusRing(theme: Theme, { radius = "xs" }: FocusRingOptions = {}): CSSObject {
  return {
    position: "relative",
    outline: "none",
    "&:focus-visible::before": {
      content: '""',
      position: "absolute",
      inset: -4,
      border: `2px solid ${wizTokens(theme).palette["border/focus"]}`,
      borderRadius: corner(theme, radius),
      pointerEvents: "none",
    },
  };
}

export interface EaseOptions {
  duration?: DurationToken;
  easing?: EasingToken;
  delay?: DelayToken;
}

/**
 * A CSS transition built from the Motion tokens.
 * `ease(theme, "background-color", "color")` uses duration/fast + easing/standard;
 * pass an options object first to change them: `ease(theme, { duration: "normal" }, "opacity")`.
 */
export function ease(theme: Theme, ...args: (string | EaseOptions)[]): string {
  const opts = (typeof args[0] === "object" ? args.shift() : {}) as EaseOptions;
  const props = args as string[];
  const m = wizTokens(theme).motion;
  const d = m.duration[opts.duration ?? "fast"];
  const e = m.easing[opts.easing ?? "standard"];
  const delay = m.delay[opts.delay ?? "none"];
  return (props.length ? props : ["all"]).map((p) => `${p} ${d} ${e} ${delay}`).join(", ");
}

/**
 * shouldForwardProp for styled(): keeps styling-only props off the DOM.
 * `styled("button", { shouldForwardProp: omitProps("size", "tone") })`
 */
export function omitProps(...names: string[]) {
  const blocked = new Set([...names, "ownerState", "theme", "sx", "as"]);
  return (prop: PropertyKey): boolean => typeof prop !== "string" || !blocked.has(prop);
}

/**
 * Figma's "inside" stroke: drawn on top of the content, inside the edge, without changing the
 * layout (padding is measured from the outer edge, as in Figma). Adds `position: relative`.
 */
export function insideStroke(theme: Theme, token: PaletteToken, width = 1): CSSObject {
  return {
    position: "relative",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      boxShadow: `inset 0 0 0 ${width}px ${wizTokens(theme).palette[token]}`,
      pointerEvents: "none",
    },
  };
}

/**
 * A Figma "inside" stroke whose colour and width can change per state: add `strokeLayer()` to
 * the root, then `stroke(theme, token, width)` in each state's styles.
 */
export function strokeLayer(): CSSObject {
  return {
    position: "relative",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      boxShadow: "inset 0 0 0 var(--wiz-stroke-w, 1px) var(--wiz-stroke, transparent)",
      pointerEvents: "none",
    },
  };
}
export function stroke(theme: Theme, token: PaletteToken | null, width = 1): CSSObject {
  return {
    "--wiz-stroke": token ? wizTokens(theme).palette[token] : "transparent",
    "--wiz-stroke-w": `${width}px`,
  } as CSSObject;
}

/** Text that only screen readers read (e.g. ", 3 applied", ", sold out"). */
export const visuallyHidden: CSSObject = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};
