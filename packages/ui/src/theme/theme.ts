import type { CSSProperties } from "react";
import { createTheme, type Theme } from "@mui/material/styles";
import {
  baseSpacing,
  elevation,
  figmaSource,
  fontFamily,
  grid,
  motion,
  palette,
  radius,
  spacing,
  textStyles,
  typeScale,
  type ColorMode,
  type Density,
  type PaletteToken,
  type TextStyleName,
} from "./tokens";

/** Everything from the Figma variables, available on `theme.wiz`. */
export interface WizTokens {
  mode: ColorMode;
  source: typeof figmaSource;
  /** Semantic colours for the active mode, keyed without the `palette/` prefix. */
  palette: Record<PaletteToken, string>;
  spacing: typeof spacing;
  radius: typeof radius;
  grid: typeof grid;
  typeScale: typeof typeScale;
  fontFamily: typeof fontFamily;
  textStyles: typeof textStyles;
  elevation: typeof elevation;
  motion: typeof motion;
}

type FigmaTextVariants = Record<TextStyleName, CSSProperties>;
type FigmaTextVariantFlags = Record<TextStyleName, true>;

declare module "@mui/material/styles" {
  interface Theme {
    wiz: WizTokens;
  }
  interface ThemeOptions {
    wiz?: WizTokens;
  }
  // Every Figma text style is a Typography variant under its Figma name.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyVariants extends FigmaTextVariants {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyVariantsOptions extends Partial<FigmaTextVariants> {}
}

declare module "@mui/material/Typography" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyPropsVariantOverrides extends FigmaTextVariantFlags {}
}

/** A Figma text style as plain CSS for the density. */
export function textStyleCss(
  style: TextStyleName,
  density: Density = "desktop",
): CSSProperties {
  const s = textStyles[style];
  const scale = typeScale[density] as Record<string, number>;
  const size = scale[`size/${s.size}`];
  const leading = scale[`leading/${s.leading}`];
  const tracking = scale[`tracking/${s.tracking}`];
  if (size === undefined || leading === undefined || tracking === undefined)
    throw new Error(`Text style ${style} references a missing typography token`);
  return {
    fontFamily: fontFamily[s.family],
    fontWeight: s.fontWeight,
    fontSize: `${size}px`,
    lineHeight: `${leading}px`,
    letterSpacing: `${tracking}px`,
    textTransform: s.textTransform as CSSProperties["textTransform"],
  };
}

/**
 * MUI's standard Typography variants, mapped onto Figma text styles so stock MUI components
 * (and `<Typography variant="h4">`) use the design system's type scale. Desktop values.
 */
const MUI_VARIANTS = {
  h1: "Display/XL/Regular",
  h2: "Display/LG/Regular",
  h3: "Display/MD/Regular",
  h4: "Display/SM/Regular",
  h5: "Display/XS/Regular",
  h6: "Text/XL/Semibold",
  subtitle1: "Text/MD/Medium",
  subtitle2: "Text/SM/Medium",
  body1: "Text/SM/Regular",
  body2: "Text/XS/Regular",
  button: "Text/SM/Medium",
  caption: "Text/XS/Regular",
  overline: "Text/2XS/Semibold (2)",
} as const satisfies Record<string, TextStyleName>;

const figmaTypography = Object.fromEntries(
  (Object.keys(textStyles) as TextStyleName[]).map((name) => [name, textStyleCss(name)]),
) as FigmaTextVariants;
const muiTypography = Object.fromEntries(
  Object.entries(MUI_VARIANTS).map(([variant, name]) => [variant, textStyleCss(name)]),
);

const ms = (v: string) => Number.parseFloat(v);

/**
 * Builds the MUI theme for a colour mode. Standard MUI keys are mapped from the semantic tokens
 * so stock MUI behaviour (ripples off, text colour, paper) agrees with the design system; every
 * token is on `theme.wiz` for the components themselves.
 */
export function createWizTheme(mode: ColorMode = "light"): Theme {
  const p = palette[mode] as Record<PaletteToken, string>;
  const wiz: WizTokens = {
    mode,
    source: figmaSource,
    palette: p,
    spacing,
    radius,
    grid,
    typeScale,
    fontFamily,
    textStyles,
    elevation,
    motion,
  };
  const body = textStyles["Text/SM/Regular"];

  return createTheme({
    wiz,
    palette: {
      mode,
      primary: {
        main: p["primary/main"],
        light: p["primary/light"],
        dark: p["primary/dark"],
        contrastText: p["primary/on"],
      },
      secondary: {
        main: p["secondary/main"],
        light: p["secondary/light"],
        dark: p["secondary/dark"],
        contrastText: p["secondary/on"],
      },
      success: {
        main: p["success/main"],
        light: p["success/light"],
        dark: p["success/dark"],
        contrastText: p["success/on"],
      },
      error: {
        main: p["error/main"],
        light: p["error/light"],
        dark: p["error/dark"],
        contrastText: p["error/on"],
      },
      warning: {
        main: p["warning/main"],
        light: p["warning/light"],
        dark: p["warning/dark"],
        contrastText: p["warning/on"],
      },
      info: {
        main: p["info/main"],
        light: p["info/light"],
        dark: p["info/dark"],
        contrastText: p["info/on"],
      },
      text: {
        primary: p["text/primary"],
        secondary: p["text/secondary"],
        disabled: p["text/disabled"],
      },
      background: { default: p["background/canvas"], paper: p["background/surface"] },
      divider: p["border/hairline"],
      action: {
        hover: p["background/hover"],
        selected: p["background/selected"],
        disabled: p["text/disabled"],
        disabledBackground: p["background/disabled"],
        focus: p["focus/ring"],
      },
    },
    typography: {
      fontFamily: fontFamily[body.family],
      fontSize: typeScale.desktop[`size/${body.size}`],
      fontWeightLight: 300,
      fontWeightRegular: 400,
      fontWeightMedium: 500,
      fontWeightBold: 600,
      ...muiTypography,
      ...figmaTypography,
    },
    // theme.spacing(n) is Figma's spacing/n (desktop): `sx={{ p: 4 }}` is spacing/4 = 16 px.
    spacing: [...baseSpacing.desktop],
    shape: { borderRadius: radius.desktop.md },
    shadows: [
      "none",
      elevation["1"].css,
      elevation["2"].css,
      elevation["3"].css,
      elevation["4"].css,
      elevation["5"].css,
      ...Array<string>(19).fill(elevation["5"].css),
    ] as Theme["shadows"],
    transitions: {
      duration: {
        shortest: ms(motion.duration.instant),
        shorter: ms(motion.duration.fast),
        short: ms(motion.duration.fast),
        standard: ms(motion.duration.normal),
        complex: ms(motion.duration.slow),
        enteringScreen: ms(motion.duration.normal),
        leavingScreen: ms(motion.duration.fast),
      },
      easing: {
        easeInOut: motion.easing.standard,
        easeOut: motion.easing.enter,
        easeIn: motion.easing.exit,
        sharp: motion.easing.standard,
      },
    },
    components: {
      MuiButtonBase: { defaultProps: { disableRipple: true } },
    },
  });
}
