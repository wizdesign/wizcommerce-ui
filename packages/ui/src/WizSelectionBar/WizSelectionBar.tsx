"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
  space,
  textStyle,
  visuallyHidden,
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
  gap: space(theme, "desktop", "component/lg"),
  borderRadius: corner(theme, "md"),
  color: c(theme, "text/primary"),
  ...(layout === "inline"
    ? {
        height: 48,
        padding: `0 ${space(theme, "desktop", "component/lg")}`,
        background: c(theme, "primary/bg"),
      }
    : {
        ...insideStroke(theme, "border/hairline"),
        minHeight: 64,
        padding:
          layout === "web"
            ? `${space(theme, "desktop", "component/md")} ${space(theme, "desktop", "component/xl")}`
            : // Figma's Mobile bar uses the mobile density: component/xl is 20 px there.
              `${space(theme, "mobile", "component/md")} ${space(theme, "mobile", "component/md")} ${space(theme, "mobile", "component/md")} ${space(theme, "mobile", "component/xl")}`,
        background: c(theme, "background/surface"),
        boxShadow: shadow(theme, "5"),
      }),
  "& .info": {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", layout === "inline" ? "component/sm" : "component/md"),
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
  "& .live": visuallyHidden,
  "& .actions": {
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    gap: space(theme, "desktop", layout === "web" ? "component/md" : "component/sm"),
  },
}));

// The toolbar's controls, including ones the roving tabindex has taken out of the Tab order.
const ITEMS = "button:not(:disabled), a[href], [tabindex]:not(.live)";

// How long the live region stays empty after mount (ms).
const LIVE_DELAY = 100;

// Before paint on the client; useEffect on the server, where layout effects warn.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Figma `WizSelectionBar`: the bulk-selection bar shown while rows or cards are selected. It names
 * the count (a polite live region), offers Clear, and holds the batch actions.
 * A `role="toolbar"`: one Tab stop (roving tabindex); Left/Right arrows and Home/End move between
 * its buttons.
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

    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLDivElement);

    // The live region mounts empty and gets the count a moment later: most screen readers skip a
    // live region's first content, so filling it in a later task makes "1 selected" heard. A
    // timer, not an effect alone: after a click React runs effects in the same task as the mount.
    const [ready, setReady] = useState(false);
    useEffect(() => {
      const timer = setTimeout(() => setReady(true), LIVE_DELAY);
      return () => clearTimeout(timer);
    }, []);
    const spoken = ready ? label : "";

    // Roving tabindex: only the last-focused control (first by default) is a Tab stop.
    const active = useRef<HTMLElement | null>(null);
    const items = () =>
      root.current ? Array.from(root.current.querySelectorAll<HTMLElement>(ITEMS)) : [];
    const rove = () => {
      const list = items();
      const current =
        active.current && list.includes(active.current) ? active.current : list[0];
      for (const el of list) el.setAttribute("tabindex", el === current ? "0" : "-1");
    };
    useIsoLayoutEffect(rove);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const list = items();
      const at = list.indexOf(document.activeElement as HTMLElement);
      if (at < 0 || list.length < 2) return;
      event.preventDefault();
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? list.length - 1
            : (at + (event.key === "ArrowRight" ? 1 : -1) + list.length) % list.length;
      list[next]?.focus();
    };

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
        ref={root}
        role="toolbar"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        layout={layout}
        onKeyDown={handleKeyDown}
        {...rest}
        onFocus={(event) => {
          rest.onFocus?.(event);
          if (items().includes(event.target)) {
            active.current = event.target;
            rove();
          }
        }}
      >
        <div className="info">
          {layout === "inline" ? <CheckIcon size={16} /> : null}
          <span className="count" aria-hidden="true">
            {label}
          </span>
          <span className="live" role="status">
            {spoken}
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
