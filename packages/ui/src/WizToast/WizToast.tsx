"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent, MouseEvent } from "react";
import { styled } from "@mui/material/styles";
import { AlertCircleIcon } from "@wizdesign/icons/AlertCircleIcon";
import { ArrowBackUpIcon } from "@wizdesign/icons/ArrowBackUpIcon";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { RotateIcon } from "@wizdesign/icons/RotateIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import { color as c, corner, omitProps, shadow, space, textStyle } from "../theme";
import { WizButton } from "../WizButton";
import type { WizToastProps } from "./WizToast.types";

type Platform = NonNullable<WizToastProps["platform"]>;

// Measured from the Figma variants (59850:433). Web: hugs, padding 8 · 8 · 8 · 16, gap 12,
// min 48 tall, message wraps at 400 px. Mobile: fills, the action sits right-aligned below.
const Root = styled("div", { shouldForwardProp: omitProps("platform") })<{
  platform: Platform;
}>(({ theme, platform }) => {
  const sm = space(theme, "desktop", "component/sm");
  return {
    display: platform === "web" ? "inline-flex" : "flex",
    flexDirection: platform === "web" ? "row" : "column",
    alignItems: platform === "web" ? "center" : "stretch",
    gap: platform === "web" ? space(theme, "desktop", "component/md") : 0,
    boxSizing: "border-box",
    width: platform === "web" ? undefined : "100%",
    maxWidth: "100%",
    minHeight: 48,
    padding: `${sm} ${sm} ${sm} ${space(theme, "desktop", "component/lg")}`,
    borderRadius: corner(theme, "xl"),
    background: c(theme, "background/tooltip"),
    boxShadow: shadow(theme, "3"),
    color: c(theme, "text/inverse"),
    "& .row": {
      display: "flex",
      alignItems: platform === "web" ? "center" : "flex-start",
      gap: space(theme, "desktop", "component/md"),
      minWidth: 0,
      flex: platform === "web" ? "0 1 auto" : undefined,
    },
    // The icon sits on the message's first line: 32 px row, 18 px icon.
    "& .icon": {
      flexShrink: 0,
      display: "flex",
      padding: "7px 0",
      color: c(theme, "icon/inverse"),
    },
    "& .message": {
      ...textStyle(theme, "Text/SM/Regular"),
      margin: 0,
      padding: "6px 0",
      minWidth: 0,
      maxWidth: platform === "web" ? 400 : undefined,
      flex: platform === "web" ? "0 1 auto" : "1 1 auto",
      overflowWrap: "anywhere",
    },
    "& .actions": {
      display: "flex",
      alignItems: "center",
      flexShrink: 0,
      gap: space(theme, "desktop", "component/xs"),
    },
    "& .footer": { display: "flex", justifyContent: "flex-end" },
  };
});

/**
 * WizToast: a short, temporary message about something that just happened. Error offers Retry,
 * Success offers Undo; both sit on the dark tooltip surface.
 *
 * Announced, never focused: error is role="alert", success role="status", and focus stays where
 * the person was working. Tab still reaches the action and close; Escape dismisses. It stays at
 * least 6 s (10 s with an action) and pauses while hovered or focused.
 *
 * Show one at a time, replacing the last: bottom-centre 24 px above the edge on web, 16 px
 * above the bottom bar with 16 px side margins on mobile. The app places it.
 */
export const WizToast = forwardRef<HTMLDivElement, WizToastProps>(function WizToast(
  {
    type: typeProp = "error",
    platform: platformProp = "web",
    message,
    action,
    dismissible = true,
    dismissLabel = "Dismiss",
    onClose,
    autoHideDuration,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const type = typeProp === "success" ? "success" : "error";
  const platform: Platform = platformProp === "mobile" ? "mobile" : "web";
  const duration = autoHideDuration === undefined ? (action ? 10000 : 6000) : autoHideDuration;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;

  // Restarts from the full duration after a pause, so a person who looked away still has time.
  const canClose = !!onClose;
  useEffect(() => {
    if (!canClose || duration === null || hovered || focused) return;
    const timer = setTimeout(() => close.current?.("timeout"), duration);
    return () => clearTimeout(timer);
  }, [canClose, duration, hovered, focused]);

  const Status = type === "success" ? CheckIcon : AlertCircleIcon;
  const icon = (
    <span className="icon" aria-hidden>
      <Status size={18} />
    </span>
  );
  const messageEl = <p className="message">{message}</p>;
  const actionEl = action ? (
    <WizButton
      variant="tertiary"
      surface="inverse"
      size="sm"
      label={action.label}
      iconLeft={action.icon ?? (type === "success" ? ArrowBackUpIcon : RotateIcon)}
      onClick={action.onClick}
    />
  ) : null;
  const closeEl =
    onClose && dismissible ? (
      <WizButton
        variant="tertiary"
        surface="inverse"
        size="sm"
        iconOnly
        iconLeft={XIcon}
        aria-label={dismissLabel}
        onClick={() => onClose("dismiss")}
      />
    ) : null;

  return (
    <Root
      ref={ref}
      role={type === "error" ? "alert" : "status"}
      aria-atomic
      platform={platform}
      onMouseEnter={(e: MouseEvent<HTMLDivElement>) => {
        setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e: MouseEvent<HTMLDivElement>) => {
        setHovered(false);
        onMouseLeave?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLDivElement>) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        onBlur?.(e);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(e);
        if (e.key === "Escape" && onClose && !e.defaultPrevented) {
          e.preventDefault();
          onClose("escape");
        }
      }}
      {...rest}
    >
      {platform === "web" ? (
        <>
          <div className="row">
            {icon}
            {messageEl}
          </div>
          {actionEl || closeEl ? (
            <div className="actions">
              {actionEl}
              {closeEl}
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className="row">
            {icon}
            {messageEl}
            {closeEl}
          </div>
          {actionEl ? <div className="footer">{actionEl}</div> : null}
        </>
      )}
    </Root>
  );
});
