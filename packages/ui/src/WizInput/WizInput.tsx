"use client";

import { forwardRef, useId, useImperativeHandle, useRef, type MouseEvent } from "react";
import { styled, type CSSObject } from "@mui/material/styles";
import type { SpaceToken } from "@wizdesign/tokens";
import { color as c, corner, ease, omitProps, space, textStyle } from "../theme";
import type { PaletteToken, TextStyleName } from "../theme";
import type {
  WizInputLabelPlacement,
  WizInputProps,
  WizInputSize,
  WizInputVariant,
} from "./WizInput.types";

const VARIANTS = ["outlined", "filled"] as const;
const SIZES = ["sm", "md", "lg"] as const;
const PLACEMENTS = ["above", "inline"] as const;

function pick<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

/** Field height, px. */
const HEIGHT: Record<WizInputSize, number> = { sm: 40, md: 48, lg: 56 };
/** Label to field and field to helper text. Inline is always component/xs. */
const GAP_ABOVE: Record<WizInputSize, SpaceToken> = {
  sm: "component/xs",
  md: "component/xs",
  lg: "component/sm",
};
/** Icon to text. */
const GAP_ICON: Record<WizInputSize, SpaceToken> = {
  sm: "component/sm",
  md: "component/md",
  lg: "component/md",
};
/** Padding X. */
const PAD_X: Record<WizInputVariant, Record<WizInputSize, SpaceToken>> = {
  outlined: { sm: "component/md", md: "component/md", lg: "component/md" },
  filled: { sm: "component/lg", md: "component/lg", lg: "component/lg" },
};
const TEXT: Record<WizInputSize, TextStyleName> = {
  sm: "Text/SM/Regular",
  md: "Text/MD/Regular",
  lg: "Text/MD/Regular",
};
const LABEL: Record<WizInputLabelPlacement, Record<WizInputSize, TextStyleName>> = {
  above: { sm: "Text/XS/Medium", md: "Text/SM/Medium", lg: "Text/SM/Medium" },
  inline: { sm: "Text/2XS/Medium", md: "Text/XS/Medium", lg: "Text/XS/Medium" },
};
const HELPER: Record<WizInputSize, TextStyleName> = {
  sm: "Text/XS/Regular",
  md: "Text/XS/Regular",
  lg: "Text/SM/Regular",
};

interface RootProps {
  variant: WizInputVariant;
  size: WizInputSize;
  placement: WizInputLabelPlacement;
  invalid: boolean;
  off: boolean;
  locked: boolean;
}

const Root = styled("div", {
  shouldForwardProp: omitProps("variant", "size", "placement", "invalid", "off", "locked"),
})<RootProps>(({ theme, variant, size, placement, invalid, off, locked }) => {
  const filled = variant === "filled";
  const notch = placement === "inline" && !filled;
  // Figma "inside" strokes: all round for Outlined, bottom only for Filled.
  const stroke = (token: PaletteToken, w: number) =>
    filled ? `inset 0 -${w}px 0 ${c(theme, token)}` : `inset 0 0 0 ${w}px ${c(theme, token)}`;
  const fill: PaletteToken = off
    ? "background/canvas"
    : locked
      ? "background/muted"
      : filled
        ? invalid
          ? "error/bg"
          : "background/canvas"
        : "background/surface";
  const border: PaletteToken = off
    ? "border/disabled"
    : invalid
      ? "error/main"
      : locked
        ? "border/default"
        : "border/strong";
  const label: PaletteToken = off ? "text/disabled" : invalid ? "error/main" : "text/secondary";
  // Empty, Has value and Focused all use border/strong (Figma); focus turns the label text/primary.
  const quiet: CSSObject =
    off || invalid || locked
      ? {}
      : { "&:focus-within .label": { color: c(theme, "text/primary") } };

  const s = (token: SpaceToken) => space(theme, "desktop", token);
  return {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: s(placement === "above" ? GAP_ABOVE[size] : "component/xs"),
    width: "100%",
    minWidth: 0,
    paddingTop: notch ? s("component/sm") : 0,
    "& .label": {
      ...textStyle(theme, LABEL[placement][size]),
      color: c(theme, label),
      transition: ease(theme, "color"),
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    "& .notch": {
      position: "absolute",
      zIndex: 1,
      top: 0,
      left: s("component/md"),
      maxWidth: `calc(100% - ${s("component/xl")})`,
      padding: `0 ${s("component/xs")}`,
      background: c(theme, "background/surface"),
    },
    "& .field": {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: s(GAP_ICON[size]),
      height: HEIGHT[size],
      padding: `0 ${s(PAD_X[variant][size])}`,
      borderRadius: filled
        ? `${corner(theme, "xs")} ${corner(theme, "xs")} 0 0`
        : corner(theme, "xs"),
      background: c(theme, fill),
      boxShadow: stroke(border, invalid && !off ? 2 : 1),
      cursor: off ? "default" : "text",
      transition: ease(theme, "box-shadow"),
    },
    // The design-system focus ring: 2 px border/focus, 4 px outside the field.
    "& .field:focus-within::before": {
      content: '""',
      position: "absolute",
      inset: -4,
      border: `2px solid ${c(theme, "border/focus")}`,
      borderRadius: corner(theme, "xs"),
      pointerEvents: "none",
    },
    "& .content": {
      flex: 1,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
    },
    "& input": {
      ...textStyle(theme, TEXT[size]),
      flex: 1,
      minWidth: 0,
      width: "100%",
      margin: 0,
      padding: 0,
      border: 0,
      outline: "none",
      background: "transparent",
      color: c(theme, off ? "text/disabled" : "text/primary"),
      "&::placeholder": { color: c(theme, "text/placeholder"), opacity: 1 },
      // Safari fades disabled text on its own; keep the token colour.
      "&:disabled": { WebkitTextFillColor: c(theme, "text/disabled"), opacity: 1 },
    },
    "& .icon": { flexShrink: 0, color: c(theme, off ? "icon/disabled" : "icon/secondary") },
    "& .helper": {
      ...textStyle(theme, HELPER[size]),
      color: c(theme, off ? "text/disabled" : invalid ? "error/main" : "text/secondary"),
    },
    ...quiet,
  };
});

/**
 * Figma `WizInput`: a single-line text field with a label, helper text and optional icons.
 * A native `<input>` tied to a `<label>`: clicking the label or anywhere in the field focuses it.
 * The helper text is linked with aria-describedby; `error` sets aria-invalid.
 */
export const WizInput = forwardRef<HTMLInputElement, WizInputProps>(function WizInput(
  {
    variant: variantProp = "outlined",
    size: sizeProp = "sm",
    labelPlacement = "above",
    label,
    helperText,
    error = false,
    iconLeft: IconLeft,
    iconRight: IconRight,
    onValueChange,
    onChange,
    id: idProp,
    placeholder,
    disabled = false,
    readOnly = false,
    className,
    style,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const variant = pick(variantProp, VARIANTS, "outlined");
  const size = pick(sizeProp, SIZES, "sm");
  const placement = pick(labelPlacement, PLACEMENTS, "above");
  const autoId = useId();
  const id = idProp ?? autoId;
  const helperId = helperText != null ? `${id}-helper` : undefined;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);

  // Clicks on the padding or an icon focus the input, as on a native field.
  const focusInput = (e: MouseEvent) => {
    if (e.target !== input.current && !disabled) {
      e.preventDefault();
      input.current?.focus();
    }
  };

  const labelEl =
    label != null ? (
      <label
        htmlFor={id}
        className={placement === "inline" && variant === "outlined" ? "label notch" : "label"}
      >
        {label}
      </label>
    ) : null;

  const field = (
    <input
      ref={input}
      id={id}
      // A blank placeholder lets the styles tell Empty from Has value (:placeholder-shown).
      placeholder={placeholder ?? " "}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={error || undefined}
      aria-describedby={[describedBy, helperId].filter(Boolean).join(" ") || undefined}
      onChange={(e) => {
        onChange?.(e);
        onValueChange?.(e.target.value);
      }}
      {...rest}
    />
  );

  return (
    <Root
      variant={variant}
      size={size}
      placement={placement}
      invalid={error}
      off={disabled}
      locked={readOnly}
      className={className}
      style={style}
    >
      {placement === "inline" && variant === "filled" ? null : labelEl}
      <div className="field" onMouseDown={focusInput}>
        {IconLeft ? <IconLeft className="icon" size={24} /> : null}
        {placement === "inline" && variant === "filled" ? (
          <div className="content">
            {labelEl}
            {field}
          </div>
        ) : (
          field
        )}
        {IconRight ? <IconRight className="icon" size={24} /> : null}
      </div>
      {helperText != null ? (
        <span id={helperId} className="helper">
          {helperText}
        </span>
      ) : null}
    </Root>
  );
});
