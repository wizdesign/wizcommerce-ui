"use client";

import { forwardRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, insideStroke, omitProps, wizSpace } from "../theme";
import { WizTab } from "../WizTab";
import type { WizTabVariant } from "../WizTab";
import type { WizViewToggleProps } from "./WizViewToggle.types";

type Type = "icon" | "text" | "segmented";
type Size = "md" | "sm";

const TYPES: readonly Type[] = ["icon", "text", "segmented"];

const Root = styled("div", { shouldForwardProp: omitProps("kind", "size") })<{
  kind: Type;
  size: Size;
}>(({ theme, kind, size }) => {
  const segmented = kind === "segmented";
  return {
    // Figma: a hairline edge on every track except Segmented md.
    ...(segmented && size === "md"
      ? { position: "relative" }
      : insideStroke(theme, "border/hairline")),
    display: "inline-flex",
    alignItems: "center",
    boxSizing: "border-box",
    verticalAlign: "middle",
    // Figma: the track hugs its items, also as a grid item.
    justifySelf: "start",
    flexShrink: 0,
    height: size === "md" ? 40 : 32,
    padding: wizSpace(1),
    gap: segmented ? wizSpace(1) : 0,
    borderRadius: corner(theme, "xs"),
    background: c(theme, segmented ? "background/selected" : "background/muted"),
    // The pressed item's edge is border/default here (WizTab alone uses hairline, or none
    // on Segment - small).
    "& > [aria-pressed='true']": { "--wiz-stroke": c(theme, "border/default") },
    // Figma draws both icons in icon/primary; the pressed one is marked by its chip alone.
    ...(kind === "icon"
      ? { "& > button:not(:disabled)": { color: c(theme, "icon/primary") } }
      : {}),
    // Icon sm: 32 × 24 items. WizTab's Segment - icon is 36 × 32.
    ...(kind === "icon" && size === "sm"
      ? { "& > button": { width: 32, minWidth: 32, height: 24 } }
      : {}),
  };
});

/**
 * Figma `WizViewToggle`: switches how one set of data is shown, e.g. grid or list, or which
 * orders are listed. A `role="group"` of WizTab segment buttons with `aria-pressed` (not tabs:
 * no panel changes identity). Tab reaches each item; Enter or Space presses it.
 */
export const WizViewToggle = forwardRef<HTMLDivElement, WizViewToggleProps>(
  function WizViewToggle(
    {
      items,
      value: valueProp,
      defaultValue,
      onValueChange,
      type: typeProp = "icon",
      size: sizeProp = "md",
      ...rest
    },
    ref,
  ) {
    const kind: Type = TYPES.includes(typeProp) ? typeProp : "icon";
    const size: Size = sizeProp === "sm" ? "sm" : "md";
    const [own, setOwn] = useState(defaultValue ?? items[0]?.value);
    const value = valueProp ?? own;
    const variant: WizTabVariant =
      kind === "icon" ? "segment-icon" : size === "sm" ? "segment-small" : "segment";

    return (
      <Root ref={ref} role="group" kind={kind} size={size} {...rest}>
        {items.map((item) => {
          const pressed = item.value === value;
          return (
            <WizTab
              key={item.value}
              variant={variant}
              label={item.label}
              icon={item.icon}
              count={item.count}
              notification={item.notification}
              disabled={item.disabled}
              selected={pressed}
              // Buttons, not tabs: WizTab passes these through after its own tab defaults.
              role={undefined}
              aria-selected={undefined}
              tabIndex={0}
              aria-pressed={pressed}
              onClick={() => {
                if (pressed) return;
                if (valueProp === undefined) setOwn(item.value);
                onValueChange?.(item.value);
              }}
            />
          );
        })}
      </Root>
    );
  },
);
