"use client";

import { forwardRef, type MouseEvent } from "react";
import { keyframes, styled } from "@mui/material/styles";
import type { CSSObject, Theme } from "@mui/material/styles";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  space,
  textStyle,
  wizTokens,
} from "../theme";
import type { PaletteToken, TextStyleName } from "../theme";
import { PlusIcon } from "@wizdesign/icons/PlusIcon";
import { WizPilotIcon } from "@wizdesign/icons/WizPilotIcon";
import type { WizButtonProps, WizButtonVariant } from "./WizButton.types";

type Size = NonNullable<WizButtonProps["size"]>;
type Look = { fill?: PaletteToken; line?: PaletteToken; text: PaletteToken };
interface Palette {
  rest: Look;
  hover: Partial<Look>;
  pressed: Partial<Look>;
  disabled: Partial<Look>;
  spinner: PaletteToken;
}

/** Colours per type and surface, read from the Figma variants (440:99). */
const PALETTE: Record<string, Palette> = {
  primary: {
    rest: { fill: "background/bold", text: "text/inverse" },
    hover: { fill: "background/bold-hover" },
    pressed: { fill: "background/bold-pressed" },
    disabled: { fill: "background/bold-disabled", text: "text/disabled" },
    spinner: "icon/inverse",
  },
  "primary-inverse": {
    rest: { fill: "background/surface", text: "text/primary" },
    hover: { fill: "background/hover" },
    pressed: { fill: "background/selected" },
    disabled: { fill: "inverse/hover", text: "inverse/text-disabled" },
    spinner: "icon/primary",
  },
  secondary: {
    rest: { line: "border/bold", text: "text/primary" },
    hover: { fill: "background/hover" },
    pressed: { fill: "background/selected" },
    disabled: { fill: "background/muted", line: "border/strong", text: "text/disabled" },
    spinner: "icon/primary",
  },
  "secondary-inverse": {
    rest: { line: "border/white", text: "text/inverse" },
    hover: { fill: "inverse/hover" },
    pressed: { fill: "inverse/pressed" },
    disabled: { line: "inverse/border-disabled", text: "inverse/text-disabled" },
    spinner: "icon/inverse",
  },
  tertiary: {
    rest: { text: "primary/text" },
    hover: { fill: "primary/bg" },
    // Figma's doc names tonal/pressed, which isn't a token; the component uses primary/bg.
    pressed: { fill: "primary/bg" },
    disabled: { text: "text/disabled" },
    spinner: "icon/brand",
  },
  "tertiary-neutral": {
    rest: { text: "text/secondary" },
    hover: { fill: "background/hover" },
    pressed: { fill: "background/hover" },
    disabled: { text: "text/disabled" },
    spinner: "icon/secondary",
  },
  "tertiary-inverse": {
    rest: { text: "text/inverse" },
    hover: { fill: "inverse/hover" },
    pressed: { fill: "inverse/pressed" },
    disabled: { text: "inverse/text-disabled" },
    spinner: "icon/inverse",
  },
  error: {
    rest: { line: "error/main", text: "error/main" },
    hover: { fill: "error/bg" },
    pressed: { fill: "error/bg", line: "error/dark", text: "error/dark" },
    disabled: { line: "border/disabled", text: "text/disabled" },
    spinner: "icon/error",
  },
  wizpilot: {
    rest: { text: "secondary/main" }, // drawn as the WizPilot gradient, see below
    hover: { text: "secondary/main" },
    pressed: { text: "secondary/dark" },
    disabled: { text: "text/disabled" },
    spinner: "secondary/main",
  },
  // Icon only: a filled purple square with a white icon.
  "wizpilot-icon": {
    rest: { fill: "secondary/main", text: "icon/inverse" },
    hover: { fill: "secondary/dark" },
    pressed: { fill: "secondary/dark" },
    disabled: { fill: "background/bold-disabled", text: "text/disabled" },
    spinner: "icon/inverse",
  },
  "wizpilot-ask": {
    rest: { fill: "background/surface", text: "text/primary" },
    hover: { fill: "background/hover" },
    pressed: { fill: "background/selected" },
    disabled: { text: "text/disabled" },
    spinner: "icon/primary",
  },
};

const HEIGHT: Record<Size, number> = { sm: 32, md: 40, lg: 48 };
const ICON: Record<Size, number> = { sm: 16, md: 18, lg: 20 };
const TEXT_BUTTON: Record<Size, TextStyleName> = {
  sm: "Text/XS/Medium",
  md: "Text/SM/Medium",
  lg: "Text/SM/Medium",
};
const TEXT_LINK: Record<Size, TextStyleName> = {
  sm: "Text/XS/Medium",
  md: "Text/SM/Medium",
  lg: "Text/MD/Medium",
};

const spin = keyframes({ to: { transform: "rotate(360deg)" } });

/** Fill, label colour and 1 px inside outline for one state. The outline is drawn by ::after. */
function look(theme: Theme, l: Partial<Look>, base: Look): CSSObject {
  const m = { ...base, ...l };
  return {
    background: m.fill ? c(theme, m.fill) : "transparent",
    color: c(theme, m.text),
    "--wiz-button-line": m.line ? c(theme, m.line) : "transparent",
  };
}

interface RootProps {
  kind: WizButtonVariant;
  inverse: boolean;
  size: Size;
  square: boolean;
  busy: boolean;
}
const Root = styled("button", {
  shouldForwardProp: omitProps("kind", "inverse", "size", "square", "busy"),
})<RootProps>(({ theme, kind, inverse, size, square, busy }) => {
  const pilot = kind === "wizpilot-ask" || kind === "wizpilot-summarize";
  const key = pilot
    ? "wizpilot-ask"
    : kind === "wizpilot" && square
      ? "wizpilot-icon"
      : inverse && ["primary", "secondary", "tertiary", "tertiary-neutral"].includes(kind)
        ? // Figma draws Tertiary Neutral on Inverse exactly like Tertiary on Inverse.
          `${kind === "tertiary-neutral" ? "tertiary" : kind}-inverse`
        : kind;
  const p = PALETTE[key] ?? PALETTE.primary!;
  const tertiary = kind === "tertiary" || kind === "tertiary-neutral";
  const textLike = tertiary || kind === "wizpilot";
  const h = square || !textLike ? (HEIGHT[size] ?? HEIGHT.sm) : 24;
  return {
    position: "relative",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      boxShadow: "inset 0 0 0 1px var(--wiz-button-line)",
      pointerEvents: "none",
    },
    ...focusRing(theme, {
      radius: pilot ? "full" : square && kind === "wizpilot" ? "lg" : "xs",
    }),
    ...textStyle(
      theme,
      pilot || !textLike
        ? (TEXT_BUTTON[size] ?? TEXT_BUTTON.sm)
        : (TEXT_LINK[size] ?? TEXT_LINK.sm),
    ),
    ...look(theme, {}, p.rest),
    appearance: "none",
    border: 0,
    margin: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    height: h,
    gap: space(theme, "desktop", "component/xs"),
    ...(square
      ? { width: h, padding: 0 }
      : {
          minWidth: tertiary ? 0 : 90,
          padding: pilot
            ? `0 ${space(theme, "desktop", "component/lg")} 0 ${space(theme, "desktop", size === "lg" ? "component/md" : "component/sm")}`
            : tertiary
              ? `0 ${space(theme, "desktop", "component/xs")}`
              : kind === "wizpilot"
                ? 0
                : `0 ${space(theme, "desktop", "component/lg")}`,
        }),
    borderRadius: pilot
      ? corner(theme, "full")
      : square
        ? kind === "wizpilot"
          ? corner(theme, "md")
          : 0
        : textLike
          ? corner(theme, "xs")
          : 0,
    transition: ease(theme, "background-color", "color", "box-shadow"),
    "& .wiz-button-label": {
      ...(kind === "wizpilot" && !square
        ? {
            flex: 1,
            textAlign: "center",
            backgroundImage: `linear-gradient(90deg, ${c(theme, "secondary/main")}, ${c(theme, "secondary/dark")} 48%, ${c(theme, "secondary/main")})`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
          }
        : {}),
      ...(busy && !pilot ? { opacity: 0 } : {}),
    },
    // Loading keeps the content's space (width doesn't change) but shows only the spinner.
    ...(busy && !pilot ? { "& > svg[data-icon]": { opacity: 0 } } : {}),
    "& .wiz-button-mark": {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 20,
      height: 20,
      flexShrink: 0,
      borderRadius: corner(theme, "full"),
      background: c(theme, "background/bold"),
    },
    "& .wiz-button-spinner": {
      ...(pilot
        ? {}
        : {
            position: "absolute",
            left: "50%",
            top: "50%",
            margin: -(ICON[size] ?? ICON.sm) / 2,
          }),
      color: c(theme, p.spinner),
      animation: `${spin} ${wizTokens(theme).motion.duration.slowest} ${wizTokens(theme).motion.easing.linear} infinite`,
      "@media (prefers-reduced-motion: reduce)": { animation: "none" },
    },
    "@media (hover: hover)": {
      "&:hover:not(:disabled)": {
        ...look(theme, p.hover, p.rest),
        ...(kind === "wizpilot"
          ? {
              "& .wiz-button-label": {
                backgroundImage: "none",
                color: c(theme, p.hover.text!),
              },
            }
          : {}),
      },
    },
    "&:active:not(:disabled)": {
      ...look(theme, p.pressed, p.rest),
      ...(kind === "wizpilot"
        ? {
            "& .wiz-button-label": {
              backgroundImage: "none",
              color: c(theme, p.pressed.text!),
            },
          }
        : {}),
    },
    "&:disabled": {
      cursor: "default",
      ...look(theme, p.disabled, p.rest),
      ...(kind === "wizpilot"
        ? {
            "& .wiz-button-label": {
              backgroundImage: "none",
              color: c(theme, "text/disabled"),
            },
          }
        : {}),
      "& .wiz-button-mark path": { fill: c(theme, "background/surface") },
    },
    ...(busy ? { cursor: "progress" } : {}),
  };
});

/** Figma's loading arc: 270° of a 2 px ring over a 25 % track, 16 / 18 / 20 px. */
function Spinner({ size }: { size: number }) {
  const r = size / 2;
  const ri = r - 2;
  const arc = `M${r} 0A${r} ${r} 0 1 1 0 ${r}H2A${ri} ${ri} 0 1 0 ${r} 2Z`;
  return (
    <svg
      className="wiz-button-spinner"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden
    >
      <circle
        cx={r}
        cy={r}
        r={r - 1}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        opacity={0.25}
      />
      <path d={arc} fill="currentColor" />
    </svg>
  );
}

const FIXED_LABEL: Partial<Record<WizButtonVariant, string>> = {
  "wizpilot-ask": "Ask WizPilot",
  "wizpilot-summarize": "Summarize with WizPilot",
};

/** The action button. A native `<button>`: Tab focuses it, Enter and Space activate it. */
export const WizButton = forwardRef<HTMLButtonElement, WizButtonProps>(function WizButton(
  {
    label,
    variant = "primary",
    surface = "default",
    size = "sm",
    iconLeft,
    iconRight,
    iconOnly = false,
    loading = false,
    type = "button",
    onClick,
    ...rest
  },
  ref,
) {
  const pilot = variant === "wizpilot-ask" || variant === "wizpilot-summarize";
  const text = FIXED_LABEL[variant] ?? label ?? "";
  const iconSize = ICON[size] ?? ICON.sm;
  // Icon only always shows an icon: Figma's default "Left icon" (plus) when none is given.
  const LeftIcon = iconLeft ?? (iconOnly ? PlusIcon : undefined);
  const RightIcon = iconRight;
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };
  return (
    <Root
      ref={ref}
      type={type}
      kind={variant}
      inverse={surface === "inverse"}
      size={size}
      square={iconOnly}
      busy={loading}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {pilot ? (
        loading ? (
          <Spinner size={iconSize} />
        ) : (
          <span className="wiz-button-mark" aria-hidden>
            <WizPilotIcon size={11.25} />
          </span>
        )
      ) : null}
      {!pilot && LeftIcon ? <LeftIcon size={iconSize} /> : null}
      {iconOnly ? null : <span className="wiz-button-label">{text}</span>}
      {!pilot && !iconOnly && RightIcon ? <RightIcon size={iconSize} /> : null}
      {loading && !pilot ? <Spinner size={iconSize} /> : null}
    </Root>
  );
});
