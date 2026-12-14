"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  focusRing,
  insideStroke,
  omitProps,
  space,
  textStyle,
} from "../theme";
import type { PaletteToken, TextStyleName } from "../theme";
import { InfoSquareRoundedIcon } from "@wizdesign/icons/InfoSquareRoundedIcon";
import { WizTooltip } from "../WizTooltip";
import type { WizBadgeColor, WizBadgeProps } from "./WizBadge.types";

type Type = NonNullable<WizBadgeProps["type"]>;
type Size = NonNullable<WizBadgeProps["size"]>;

/** [fill, label/icon/dot, outline] per colour, from the Figma variants. */
const FILLED: Record<WizBadgeColor, [PaletteToken, PaletteToken, PaletteToken?]> = {
  green: ["success/bg", "success/dark"],
  red: ["error/bg", "error/dark"],
  yellow: ["warning/bg", "warning/dark"],
  purple: ["secondary/bg", "secondary/dark"],
  blue: ["info/bg", "info/dark"],
  orange: ["primary/bg", "primary/dark"],
  neutral: ["background/muted", "text/primary", "border/hairline"],
  "neutral-inverse": ["background/bold-hover", "text/inverse"],
};
/** Outlined and inline: [label, dot/icon, outline]. */
const LINE: Record<
  Exclude<WizBadgeColor, "neutral-inverse">,
  [PaletteToken, PaletteToken, PaletteToken]
> = {
  green: ["success/text", "success/text", "success/main"],
  red: ["error/text", "error/text", "error/main"],
  yellow: ["warning/text", "warning/text", "warning/main"],
  purple: ["secondary/main", "secondary/main", "secondary/main"],
  blue: ["info/text", "info/text", "info/main"],
  orange: ["primary/text", "primary/text", "primary/main"],
  neutral: ["text/primary", "icon/primary", "border/strong"],
};

function tokens(type: Type, color: WizBadgeColor) {
  if (type === "filled" || type === "filled-indicator") {
    const [fill, fg, outline] = FILLED[color] ?? FILLED.green;
    // Filled with indicator, Neutral: Figma has no outline on it.
    return {
      fill,
      label: fg,
      mark: color === "neutral" && type === "filled-indicator" ? "icon/primary" : fg,
      outline: type === "filled" ? outline : undefined,
    } as const;
  }
  const [label, mark, outline] =
    LINE[color === "neutral-inverse" ? "neutral" : color] ?? LINE.green;
  return {
    fill: undefined,
    label,
    mark,
    outline: type === "outlined" ? outline : undefined,
  } as const;
}

const TEXT: Record<Type, Record<Size, TextStyleName>> = {
  filled: { sm: "Text/2XS/Medium", md: "Text/XS/Medium" },
  "filled-indicator": { sm: "Text/2XS/Medium", md: "Text/XS/Medium" },
  outlined: { sm: "Text/2XS/Medium", md: "Text/XS/Medium" },
  inline: { sm: "Text/2XS/Medium", md: "Text/XS/Semibold" },
};

const Root = styled("span", {
  shouldForwardProp: omitProps("type", "tone", "size", "shape", "focusable"),
})<{
  type: Type;
  tone: WizBadgeColor;
  size: Size;
  shape: "rounded" | "squared";
  focusable: boolean;
}>(({ theme, type, tone, size, shape, focusable }) => {
  const t = tokens(type, tone);
  const inline = type === "inline";
  return {
    ...(t.outline ? insideStroke(theme, t.outline) : {}),
    ...textStyle(theme, TEXT[type]?.[size] ?? "Text/2XS/Medium"),
    ...(focusable ? focusRing(theme, { radius: shape === "squared" ? "sm" : "full" }) : {}),
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    gap: space(theme, "desktop", "component/xs"),
    height: inline ? (size === "sm" ? 16 : 18) : size === "sm" ? 24 : 32,
    padding: inline ? 0 : `0 ${space(theme, "desktop", "component/sm")}`,
    borderRadius: inline ? 0 : corner(theme, shape === "squared" ? "xs" : "full"),
    background: t.fill ? c(theme, t.fill) : "none",
    color: c(theme, t.label),
    "& .wiz-badge-mark": { color: c(theme, t.mark), flexShrink: 0 },
    "& .wiz-badge-dot": {
      width: 6,
      height: 6,
      borderRadius: corner(theme, "full"),
      background: "currentColor",
    },
  };
});

/**
 * A short status label. Read inline as text, not as a control: the dot and info icon are
 * decorative. With `infoTooltip` the whole badge becomes the tooltip's focusable anchor.
 */
export const WizBadge = forwardRef<HTMLSpanElement, WizBadgeProps>(function WizBadge(
  {
    label,
    type = "filled",
    color = "green",
    size = "sm",
    shape = "rounded",
    showDotIcon = true,
    showInfoIcon = false,
    icon: Icon = InfoSquareRoundedIcon,
    iconPosition = "trailing",
    infoTooltip,
    ...rest
  },
  ref,
) {
  const hasDot = type !== "filled" && showDotIcon;
  const hasIcon = showInfoIcon || Boolean(infoTooltip);
  const dot = hasDot ? <span className="wiz-badge-mark wiz-badge-dot" aria-hidden /> : null;
  const info = hasIcon ? <Icon className="wiz-badge-mark" size={12} /> : null;
  const badge = (
    <Root
      ref={ref}
      type={type}
      tone={color}
      size={size}
      shape={shape}
      focusable={Boolean(infoTooltip)}
      tabIndex={infoTooltip ? 0 : undefined}
      {...rest}
    >
      {iconPosition === "leading" ? info : dot}
      {label}
      {iconPosition === "leading" ? dot : info}
    </Root>
  );
  return infoTooltip ? <WizTooltip text={infoTooltip}>{badge}</WizTooltip> : badge;
});
