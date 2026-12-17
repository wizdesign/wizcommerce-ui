"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { MinusIcon } from "@wizdesign/icons/MinusIcon";
import { PlusIcon } from "@wizdesign/icons/PlusIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  textStyle,
  visuallyHidden,
  wizSpace,
} from "../theme";
import type { WizQuantityStepperProps } from "./WizQuantityStepper.types";

type Size = "sm" | "md";
type Shape = "square" | "round";

// Figma: buttons 32 (sm) / 40 (md); the value is 60 wide (54 between Round's circles).
const BUTTON: Record<Size, number> = { sm: 32, md: 40 };
// Footprint shared by Add, Minimum and Default, so a row doesn't move when the state changes.
const WIDTH: Record<Shape, Record<Size, number>> = {
  square: { sm: 124, md: 140 },
  round: { sm: 124, md: 136 },
};

const Root = styled("div", { shouldForwardProp: omitProps("size", "shape") })<{
  size: Size;
  shape: Shape;
}>(({ theme, size, shape }) => {
  const b = BUTTON[size];
  const round = shape === "round";
  return {
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    width: WIDTH[shape][size],
    height: b,
    verticalAlign: "middle",
    "&.add": { justifyContent: "flex-end" },
    "&.stepper": {
      background: c(theme, "background/muted"),
      borderRadius: corner(theme, round ? "full" : "xs"),
      padding: round ? "0 1px" : 0,
    },
    "& .step": {
      ...focusRing(theme, { radius: round ? "full" : "xs" }),
      appearance: "none",
      border: 0,
      margin: 0,
      padding: 0,
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      width: b,
      height: b,
      borderRadius: round ? corner(theme, "full") : 0,
      color: c(theme, "icon/primary"),
      background: c(theme, "background/selected"),
      transition: ease(theme, "background-color"),
    },
    // The group clips its square buttons to its corners, so round them to match.
    "&.stepper:not(.round) .step:first-of-type": {
      borderRadius: `${corner(theme, "xs")} 0 0 ${corner(theme, "xs")}`,
    },
    "&.stepper:not(.round) .step:last-of-type": {
      borderRadius: `0 ${corner(theme, "xs")} ${corner(theme, "xs")} 0`,
    },
    // Round: − / delete is an outlined white circle, + a black one.
    // A real border, not insideStroke's inset shadow: it anti-aliases like Figma's on a circle.
    "&.round .step.down": {
      border: `1px solid ${c(theme, "border/bold")}`,
      boxSizing: "border-box",
      background: c(theme, "background/surface"),
      "@media (hover: hover)": {
        "&:hover": { background: c(theme, "background/hover") },
      },
    },
    "& .step.up.bold": {
      color: c(theme, "icon/inverse"),
      background: c(theme, "background/bold"),
      "@media (hover: hover)": {
        "&:hover:not(:disabled)": { background: c(theme, "background/bold-hover") },
      },
      "&:active:not(:disabled)": { background: c(theme, "background/bold-pressed") },
    },
    "&.stepper.round .step.up": {
      border: `1px solid ${c(theme, "border/bold")}`,
      boxSizing: "border-box",
    },
    "& .step:disabled": {
      cursor: "default",
      color: c(theme, "icon/disabled"),
    },
    "& .step.bold:disabled": { background: c(theme, "background/bold-disabled") },
    "& .value": {
      ...focusRing(theme, { radius: "xs" }),
      flex: round ? 1 : "none",
      width: round ? "auto" : 60,
      minWidth: 0,
      height: round ? b - 2 : b,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      ...textStyle(theme, round ? "Text/SM/Semibold" : "Text/XS/Semibold"),
      color: c(theme, "text/primary"),
      fontVariantNumeric: "tabular-nums",
      cursor: "default",
    },
    // Figma draws the chip at y 30 in a 40 px group that clips, so half of it is cut off.
    // Here it sits under the value, inside the group.
    "& .added": {
      ...textStyle(theme, "Text/2XS/Regular"),
      color: c(theme, "text/tertiary"),
      background: c(theme, "background/surface"),
      borderRadius: corner(theme, "full"),
      padding: `0 ${wizSpace(2)}`,
      whiteSpace: "nowrap",
    },
    "& .live": visuallyHidden,
  };
});

const ReadOnly = styled("div")(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: wizSpace(2),
  boxSizing: "border-box",
  height: 32,
  padding: `0 ${wizSpace(6)}`,
  // Figma: 6, not bound to a radius variable (radius/sm is 4, md 8).
  borderRadius: 6,
  background: c(theme, "background/muted"),
  verticalAlign: "middle",
  "& .label": { ...textStyle(theme, "Text/XS/Medium"), color: c(theme, "text/tertiary") },
  "& .value": {
    ...textStyle(theme, "Text/SM/Semibold"),
    color: c(theme, "text/secondary"),
    fontVariantNumeric: "tabular-nums",
  },
}));

const defaultFormat = (n: number) => n.toLocaleString();

/**
 * Figma `WizQuantityStepper`: sets how many of a product go in the cart. It starts as a single +
 * (Add); the first tap adds `min`. Then − / quantity / +, and at the minimum − turns into delete,
 * which sets 0 and shows Add again. The quantity is a spinbutton (Up / Down step, Home goes to
 * the minimum, End to `max`), the buttons are named after `productName`, and changes are
 * announced. Focus stays on + when Add becomes the stepper and returns to Add after delete.
 */
export const WizQuantityStepper = forwardRef<HTMLDivElement, WizQuantityStepperProps>(
  function WizQuantityStepper(
    {
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      min: minProp = 1,
      step: stepProp = 1,
      max,
      productName,
      size: sizeProp = "sm",
      shape: shapeProp = "square",
      readOnly = false,
      variantsAdded,
      formatValue = defaultFormat,
      className,
      ...rest
    },
    ref,
  ) {
    const size: Size = sizeProp === "md" ? "md" : "sm";
    const shape: Shape = shapeProp === "round" && size === "md" ? "round" : "square";
    const min = Math.max(1, minProp);
    const step = Math.max(1, stepProp);
    const [own, setOwn] = useState(defaultValue);
    const value = valueProp ?? own;
    const state = value <= 0 ? "add" : value <= min ? "minimum" : "default";

    const upRef = useRef<HTMLButtonElement>(null);
    const focusAdd = useRef(false);
    // Delete unmounts the focused button; send focus to Add, which takes its place.
    useEffect(() => {
      if (state === "add" && focusAdd.current) upRef.current?.focus();
      focusAdd.current = false;
    }, [state]);

    // Announce changes the person makes, not the first value.
    const [announce, setAnnounce] = useState("");

    const set = (next: number) => {
      const clamped =
        next <= 0 ? 0 : Math.max(min, max === undefined ? next : Math.min(max, next));
      if (clamped === value) return;
      if (valueProp === undefined) setOwn(clamped);
      onValueChange?.(clamped);
      setAnnounce(
        clamped === 0 ? `${productName} removed` : `${productName}, ${formatValue(clamped)}`,
      );
    };
    const atMax = max !== undefined && value >= max;

    if (readOnly)
      return (
        <ReadOnly
          ref={ref}
          className={className}
          role="group"
          aria-label={`Quantity of ${productName}: ${formatValue(value)}`}
          {...rest}
        >
          <span className="label" aria-hidden>
            QTY
          </span>
          <span className="value" aria-hidden>
            {formatValue(value)}
          </span>
        </ReadOnly>
      );

    const iconSize = shape === "round" ? 20 : 16;
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      const next =
        e.key === "ArrowUp"
          ? value + step
          : e.key === "ArrowDown"
            ? Math.max(min, value - step)
            : e.key === "Home"
              ? min
              : e.key === "End" && max !== undefined
                ? max
                : null;
      if (next === null) return;
      e.preventDefault();
      set(next);
    };

    return (
      <Root
        ref={ref}
        size={size}
        shape={shape}
        className={[state === "add" ? "add" : "stepper", shape, className]
          .filter(Boolean)
          .join(" ")}
        role="group"
        aria-label={`Quantity of ${productName}`}
        {...rest}
      >
        {state === "add" ? null : (
          <button
            type="button"
            className="step down"
            aria-label={
              state === "minimum"
                ? `Remove ${productName}`
                : `Decrease quantity of ${productName}`
            }
            onClick={() => {
              if (state === "minimum") {
                focusAdd.current = true;
                set(0);
              } else set(value - step);
            }}
          >
            {state === "minimum" ? (
              <TrashIcon size={iconSize} />
            ) : (
              <MinusIcon size={iconSize} />
            )}
          </button>
        )}
        {state === "add" ? null : (
          <div
            className="value"
            role="spinbutton"
            tabIndex={0}
            aria-label={`Quantity of ${productName}`}
            aria-valuenow={value}
            aria-valuetext={formatValue(value)}
            aria-valuemin={min}
            aria-valuemax={max}
            onKeyDown={onKeyDown}
          >
            <span>{formatValue(value)}</span>
            {variantsAdded && size === "md" && shape === "square" ? (
              <span className="added">{variantsAdded}</span>
            ) : null}
          </div>
        )}
        {/* The same element in every state, so focus stays on it when Add becomes +. */}
        <button
          ref={upRef}
          type="button"
          className={`step up${state === "add" || shape === "round" ? " bold" : ""}`}
          aria-label={
            state === "add" ? `Add ${productName}` : `Increase quantity of ${productName}`
          }
          disabled={atMax}
          onClick={() => set(state === "add" ? min : value + step)}
        >
          <PlusIcon size={state === "add" ? 20 : iconSize} />
        </button>
        <span className="live" aria-live="polite">
          {announce}
        </span>
      </Root>
    );
  },
);
