"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { AlertCircleIcon } from "@wizdesign/icons/AlertCircleIcon";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { CloudDownloadIcon } from "@wizdesign/icons/CloudDownloadIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import type { PaletteToken } from "@wizdesign/tokens";
import { color as c, corner, omitProps, shadow, space, textStyle } from "../theme";
import { WizButton } from "../WizButton";
import { WizProgressBar } from "../WizProgressBar";
import type { WizDownloadNudgeProps, WizDownloadNudgeState } from "./WizDownloadNudge.types";

const LOOK: Record<
  WizDownloadNudgeState,
  {
    title: string;
    action?: string;
    badge: PaletteToken;
    icon: PaletteToken;
    Icon: typeof CheckIcon;
  }
> = {
  downloading: {
    title: "Downloading export…",
    badge: "info/bg",
    icon: "info/text",
    Icon: CloudDownloadIcon,
  },
  success: {
    title: "Download complete",
    action: "Open file",
    badge: "success/bg",
    icon: "success/text",
    Icon: CheckIcon,
  },
  error: {
    title: "Download failed",
    action: "Retry download",
    badge: "error/bg",
    icon: "icon/error",
    Icon: AlertCircleIcon,
  },
};

// Measured from the Figma set (58501:539573): 360 wide, background/surface, 1 px
// border/default, radius lg (12), elevation/3, padding 16, gap 8; a 32 px badge with an 18 px
// icon, 8 px to the text; title to file name 4.
const Root = styled("div", { shouldForwardProp: omitProps("state") })<{
  state: WizDownloadNudgeState;
}>(({ theme, state }) => ({
  // Figma counts this border in the layout: the content starts 1 + 16 px in.
  border: `1px solid ${c(theme, "border/default")}`,
  boxSizing: "border-box",
  width: 360,
  maxWidth: "100%",
  display: "flex",
  flexDirection: "column",
  gap: space(theme, "desktop", "component/sm"),
  padding: space(theme, "desktop", "component/lg"),
  borderRadius: corner(theme, "lg"),
  background: c(theme, "background/surface"),
  boxShadow: shadow(theme, "3"),
  "& .row": {
    display: "flex",
    alignItems: "flex-start",
    gap: space(theme, "desktop", "component/sm"),
  },
  "& .badge": {
    flex: "0 0 32px",
    height: 32,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: corner(theme, "full"),
    background: c(theme, LOOK[state].badge),
    color: c(theme, LOOK[state].icon),
  },
  "& .text": {
    flex: "1 1 auto",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: space(theme, "desktop", "component/xs"),
    overflowWrap: "anywhere",
  },
  "& .title": {
    ...textStyle(theme, "Text/SM/Semibold"),
    color: c(theme, "text/primary"),
    margin: 0,
  },
  "& .file": {
    ...textStyle(theme, "Text/SM/Regular"),
    color: c(theme, "text/secondary"),
    margin: 0,
  },
  "& .close": { flex: "0 0 auto" },
}));

/**
 * A floating card that follows one file export: Downloading, then Success with Open file, or
 * Error with Retry download. People keep working while it runs.
 *
 * It's announced, never focused: Downloading and Success are `role="status"`, Error is
 * `role="alert"`. Success hides after 8 s (pausing on hover or focus); Error stays until
 * dismissed. Update one nudge in place as the export moves on, and place it bottom-right, 24 px
 * from the viewport edges (bottom with 16 px side margins on mobile); several stack upwards
 * 8 px apart, three at most. For steps inside a panel use WizDownloadProgress; for general
 * news, WizToast.
 */
export const WizDownloadNudge = forwardRef<HTMLDivElement, WizDownloadNudgeProps>(
  function WizDownloadNudge(
    {
      state = "downloading",
      fileName,
      progress = 0,
      onAction,
      actionLabel,
      onClose,
      autoHideDuration = 8000,
      title,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) {
    const s: WizDownloadNudgeState = state in LOOK ? state : "downloading";
    const look = LOOK[s];
    const { Icon } = look;
    const [paused, setPaused] = useState(false);
    const hovered = useRef(false);
    const focused = useRef(false);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    // Only Success hides by itself; hovering or focusing pauses it, and it restarts the full
    // time afterwards so there's always time to reach Open file.
    useEffect(() => {
      if (s !== "success" || autoHideDuration === null || paused || !onCloseRef.current) return;
      const t = setTimeout(() => onCloseRef.current?.("timeout"), autoHideDuration);
      return () => clearTimeout(t);
    }, [s, autoHideDuration, paused]);

    const sync = () => setPaused(hovered.current || focused.current);

    return (
      <Root
        ref={ref}
        state={s}
        role={s === "error" ? "alert" : "status"}
        onMouseEnter={(e) => {
          hovered.current = true;
          sync();
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          hovered.current = false;
          sync();
          onMouseLeave?.(e);
        }}
        onFocus={(e) => {
          focused.current = true;
          sync();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            focused.current = false;
            sync();
          }
          onBlur?.(e);
        }}
        {...rest}
      >
        <div className="row">
          <span className="badge" aria-hidden>
            <Icon size={18} />
          </span>
          <div className="text">
            <p className="title">{title ?? look.title}</p>
            <p className="file">{fileName}</p>
            {look.action && onAction ? (
              <WizButton
                variant="tertiary"
                size="sm"
                label={actionLabel ?? look.action}
                onClick={onAction}
              />
            ) : null}
          </div>
          {onClose ? (
            <WizButton
              className="close"
              variant="tertiary"
              size="sm"
              iconOnly
              iconLeft={XIcon}
              aria-label="Dismiss"
              onClick={() => onClose("dismiss")}
            />
          ) : null}
        </div>
        {s === "downloading" ? (
          <WizProgressBar size="sm" value={progress} aria-label={`Downloading ${fileName}`} />
        ) : null}
      </Root>
    );
  },
);
