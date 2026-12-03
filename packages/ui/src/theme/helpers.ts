import type { CSSObject, Theme } from "@mui/material/styles";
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
} from "./tokens";

const px = (n: number) => `${n}px`;

/** A semantic colour, e.g. `color(theme, "background/surface")`. */
export function color(theme: Theme, token: PaletteToken): string {
  return theme.wiz.palette[token];
}

/** A spacing token for the density, e.g. `space(theme, density, "component/sm")` → "8px". */
export function space(theme: Theme, density: Density, token: SpaceToken): string {
  return px(theme.wiz.spacing[density][token]);
}

/** Same as `space` but the raw number, for arithmetic (e.g. subtracting a border). */
export function spaceValue(theme: Theme, density: Density, token: SpaceToken): number {
  return theme.wiz.spacing[density][token];
}

/** A corner radius token, e.g. `corner(theme, "md")` → "8px". */
export function corner(theme: Theme, token: RadiusToken, density: Density = "desktop"): string {
  return px(theme.wiz.radius[density][token]);
}

/** A Figma text style resolved for the density, ready to spread into a styled() object. */
export function textStyle(
  theme: Theme,
  style: TextStyleName,
  density: Density = "desktop",
): CSSObject {
  const s = theme.wiz.textStyles[style];
  const scale = theme.wiz.typeScale[density] as Record<string, number>;
  const size = scale[`size/${s.size}`];
  const leading = scale[`leading/${s.leading}`];
  const tracking = scale[`tracking/${s.tracking}`];
  if (size === undefined || leading === undefined || tracking === undefined)
    throw new Error(`Text style ${style} references a missing typography token`);
  return {
    fontFamily: theme.wiz.fontFamily[s.family],
    fontWeight: s.fontWeight,
    fontSize: px(size),
    lineHeight: px(leading),
    letterSpacing: px(tracking),
    textTransform: s.textTransform,
  };
}

/** An elevation effect style as a CSS box-shadow, e.g. `shadow(theme, "2")`. */
export function shadow(theme: Theme, level: ElevationToken): string {
  return theme.wiz.elevation[level].css;
}

export interface FocusRingOptions {
  /** Gap between the component edge and the ring, in px. */
  offset?: number;
  /** Ring corner radius token, when the outline should not follow the element's own radius. */
  radius?: RadiusToken;
}

/**
 * The design-system focus ring: 2px `border/focus`, shown for keyboard focus only.
 * Spread into the root style of any focusable element.
 */
export function focusRing(
  theme: Theme,
  { offset = 2, radius }: FocusRingOptions = {},
): CSSObject {
  return {
    outline: "none",
    "&:focus-visible": {
      outline: `2px solid ${theme.wiz.palette["border/focus"]}`,
      outlineOffset: px(offset),
      ...(radius ? { borderRadius: corner(theme, radius) } : null),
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
  const m = theme.wiz.motion;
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
