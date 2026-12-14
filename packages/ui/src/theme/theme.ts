import type { CSSProperties } from "react";
import { createTheme, type CSSObject, type Theme } from "@mui/material/styles";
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
} from "@wiz-design/tokens";

/** Everything from the Figma variables, available on `theme.wiz`. */
export interface WizTokens {
  mode: ColorMode;
  source: typeof figmaSource;
  /** Semantic colours for the active mode, keyed without the `palette/` prefix. */
  palette: Record<PaletteToken, string>;
  spacing: typeof spacing;
  /** Figma's spacing/0…10 scale by density, indexed by step. Apps use `wizSpace(n)`. */
  baseSpacing: typeof baseSpacing;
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
 * MUI's standard Typography variants, mapped onto Figma text styles by role (the foundations
 * plan's mapping) so stock MUI components and `<Typography variant="h4">` use the design system's
 * type scale. All General Sans: Recife is for display and navigation only, through the
 * `Display/*` variants. Desktop values.
 */
const MUI_VARIANTS = {
  h1: "Text/2XL/Semibold",
  h2: "Text/XL/Semibold",
  h3: "Text/LG/Semibold",
  h4: "Text/MD/Semibold",
  h5: "Text/SM/Semibold",
  h6: "Text/XS/Semibold",
  subtitle1: "Text/SM/Semibold",
  subtitle2: "Text/XS/Medium",
  body1: "Text/MD/Regular",
  body2: "Text/SM/Regular",
  button: "Text/SM/Medium",
  caption: "Text/XS/Regular",
  overline: "Text/2XS/Caps",
} as const satisfies Record<string, TextStyleName>;

/**
 * Stock MUI components whose default variant is too small next to body1 (16/24) under this
 * mapping: DialogTitle uses h6 (12/18) and CardHeader's title h5 (14/20), under a 16/24
 * subheader. These are restyled by role instead.
 */
const MUI_COMPONENT_TEXT = {
  dialogTitle: "Text/LG/Semibold",
  cardTitle: "Text/MD/Semibold",
  cardSubheader: "Text/SM/Regular",
} as const satisfies Record<string, TextStyleName>;

/** textStyleCss() as a style object for `styleOverrides`. */
const overrideCss = (style: TextStyleName) => textStyleCss(style) as CSSObject;

const figmaTypography = Object.fromEntries(
  (Object.keys(textStyles) as TextStyleName[]).map((name) => [name, textStyleCss(name)]),
) as FigmaTextVariants;
const muiTypography = Object.fromEntries(
  Object.entries(MUI_VARIANTS).map(([variant, name]) => [variant, textStyleCss(name)]),
);

/**
 * The element each Figma-named Typography variant renders. MUI renders variants it doesn't know
 * as an inline <span>; text styles are block text, so `Text/*` and `Mono/*` render a <p> and
 * `Display/*` a <div> (pick the heading level with `component`, e.g. `component="h1"`).
 */
const figmaVariantMapping = Object.fromEntries(
  (Object.keys(textStyles) as TextStyleName[]).map((name) => [
    name,
    name.startsWith("Display/") ? "div" : "p",
  ]),
) as Record<TextStyleName, string>;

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
    baseSpacing,
    radius,
    grid,
    typeScale,
    fontFamily,
    textStyles,
    elevation,
    motion,
  };
  const body = textStyles[MUI_VARIANTS.body1];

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
      // MUI's base for pxToRem() in its own components, left at MUI's 14. The variants below set
      // their sizes in px.
      fontSize: 14,
      fontWeightLight: 300,
      fontWeightRegular: 400,
      fontWeightMedium: 500,
      fontWeightBold: 600,
      ...muiTypography,
      ...figmaTypography,
    },
    // theme.spacing() stays MUI's 8 px unit, which MUI's own components rely on. Figma's
    // spacing/n scale is wizSpace(n) and theme.wiz.baseSpacing.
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
      MuiTypography: { defaultProps: { variantMapping: figmaVariantMapping } },
      MuiDialogTitle: {
        styleOverrides: { root: overrideCss(MUI_COMPONENT_TEXT.dialogTitle) },
      },
      MuiCardHeader: {
        styleOverrides: {
          title: overrideCss(MUI_COMPONENT_TEXT.cardTitle),
          subheader: overrideCss(MUI_COMPONENT_TEXT.cardSubheader),
        },
      },
    },
  });
}
