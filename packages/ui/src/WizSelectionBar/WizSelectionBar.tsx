"use client";

import { forwardRef, useCallback } from "react";
import type { KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { SquareXIcon } from "@wizdesign/icons/SquareXIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import {
  color as c,
  corner,
  insideStroke,
  omitProps,
  shadow,
  textStyle,
  wizSpace,
} from "../theme";
import { WizButton } from "../WizButton";
import { WizDivider } from "../WizDivider";
import { WizNavIconButton } from "../WizNavIconButton";
import type { WizSelectionBarLayout, WizSelectionBarProps } from "./WizSelectionBar.types";

const Root = styled("div", { shouldForwardProp: omitProps("layout") })<{
  layout: WizSelectionBarLayout;
}>(({ theme, layout }) => ({
  boxSizing: "border-box",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: wizSpace(4),
  borderRadius: corner(theme, "md"),
  color: c(theme, "text/primary"),
  ...(layout === "inline"
    ? {
        height: 48,
        padding: `0 ${wizSpace(4)}`,
        background: c(theme, "primary/bg"),
      }
    : {
        ...insideStroke(theme, "border/hairline"),
        minHeight: 64,
        padding:
          layout === "web"
            ? `${wizSpace(3)} ${wizSpace(6)}`
            : `${wizSpace(3)} ${wizSpace(3)} ${wizSpace(3)} ${wizSpace(5)}`,
        background: c(theme, "background/surface"),
        boxShadow: shadow(theme, "5"),
      }),
  "& .info": {
    display: "flex",
    alignItems: "center",
    gap: wizSpace(layout === "inline" ? 2 : 3),
    minWidth: 0,
  },
  "& .info > hr": { height: 24, alignSelf: "center" },
  "& .info > svg": { flexShrink: 0, color: c(theme, "icon/primary") },
  "& .count": {
    ...textStyle(theme, layout === "inline" ? "Text/SM/Medium" : "Text/MD/Semibold"),
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  "& .actions": {
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    gap: wizSpace(layout === "web" ? 3 : 2),
  },
}));

const FOCUSABLE = "button:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";

/**
 * Figma `WizSelectionBar`: the bulk-selection bar shown while rows or cards are selected. It names
 * the count (a polite live region), offers Clear, and holds the batch actions.
 * A `role="toolbar"`: Left/Right arrows (and Home/End) move between its buttons.
 */
export const WizSelectionBar = forwardRef<HTMLDivElement, WizSelectionBarProps>(
  function WizSelectionBar(
    {
      layout: layoutProp = "web",
      count,
      countLabel,
      onClear,
      clearLabel = "Clear selection",
      onDismiss,
      dismissLabel = "Dismiss",
      children,
      onKeyDown,
      "aria-label": ariaLabel = "Bulk actions",
      ...rest
    },
    ref,
  ) {
    const layout: WizSelectionBarLayout =
      layoutProp === "inline" || layoutProp === "mobile" ? layoutProp : "web";
    const label = countLabel ?? `${Math.max(0, Math.floor(count) || 0)} selected`;

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (!keys.includes(event.key)) return;
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
        const at = items.indexOf(document.activeElement as HTMLElement);
        if (at < 0 || items.length < 2) return;
        event.preventDefault();
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : (at + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
      },
      [onKeyDown],
    );

    const clear = onClear ? (
      <WizButton
        variant="tertiary"
        size="md"
        label={clearLabel}
        iconLeft={layout === "inline" ? SquareXIcon : undefined}
        onClick={onClear}
      />
    ) : null;

    return (
      <Root
        ref={ref}
        role="toolbar"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        layout={layout}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        <div className="info">
          {layout === "inline" ? <CheckIcon size={16} /> : null}
          <span className="count" role="status">
            {label}
          </span>
          {layout === "web" && clear ? (
            <>
              <WizDivider orientation="vertical" />
              {clear}
            </>
          ) : null}
        </div>
        {layout === "inline" ? (
          clear || children ? (
            <div className="actions">
              {children}
              {clear}
            </div>
          ) : null
        ) : children || (layout === "mobile" && onDismiss) ? (
          <div className="actions">
            {children}
            {layout === "mobile" && onDismiss ? (
              <WizNavIconButton icon={XIcon} aria-label={dismissLabel} onClick={onDismiss} />
            ) : null}
          </div>
        ) : null}
      </Root>
    );
  },
);
