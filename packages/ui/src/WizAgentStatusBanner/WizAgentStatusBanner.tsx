"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { InfoSquareRoundedIcon } from "@wizdesign/icons/InfoSquareRoundedIcon";
import { color as c, corner, insideStroke, omitProps, space, textStyle } from "../theme";
import type { Theme } from "@mui/material/styles";
import type { PaletteToken } from "@wizdesign/tokens";
import { WizButton } from "../WizButton";
import type {
  WizAgentStatusBannerProps,
  WizAgentStatusBannerState,
} from "./WizAgentStatusBanner.types";

const fade = (colour: string, percent: number) =>
  `color-mix(in srgb, ${colour} ${percent}%, transparent)`;
const tint = (theme: Theme, token: PaletteToken, percent: number) =>
  `color-mix(in srgb, ${c(theme, token)} ${percent}%, ${c(theme, "background/surface")})`;

// Figma's backgrounds are vertical gradients, lighter at the top; Success and Error are painted
// at 80 % opacity, Warning's bottom stop at 60 %. Every colour is a palette token. Figma's
// Success stops (#e8fceb, #f5fbf6) aren't variables, so they're success/bg tinted towards the
// surface (34 % and 16 %, within 7/255 of Figma). Error's bottom stop is Figma's red/200
// (#ffcccc), which is exactly error/light half-way to the surface. Tinting towards the surface
// also keeps the banner readable in dark mode.
const look = (theme: Theme, state: WizAgentStatusBannerState) =>
  ({
    success: {
      background: `linear-gradient(to top, ${fade(tint(theme, "success/bg", 34), 80)}, ${fade(tint(theme, "success/bg", 16), 80)})`,
      border: "success/light",
      halo: "success/bg",
      dot: "success/main",
    },
    warning: {
      background: `linear-gradient(to top, ${fade(c(theme, "warning/light"), 60)}, ${c(theme, "warning/bg")})`,
      border: "warning/light",
      halo: null,
      dot: null,
    },
    error: {
      background: `linear-gradient(to top, ${fade(tint(theme, "error/light", 50), 80)}, ${fade(c(theme, "error/bg"), 80)})`,
      border: "error/light",
      halo: "error/light",
      dot: "error/main",
    },
  })[state] as {
    background: string;
    border: "success/light" | "warning/light" | "error/light";
    halo: "success/bg" | "error/light" | null;
    dot: "success/main" | "error/main" | null;
  };

// Measured from the Figma set (56321:73539): padding 12 · 16, 12 between the text and the CTA,
// 8 from the status mark to the text, 4 from the title to the body, radius 4, 1 px inside border.
const Root = styled("div", { shouldForwardProp: omitProps("state", "mobile") })<{
  state: WizAgentStatusBannerState;
  mobile: boolean;
}>(({ theme, state, mobile }) => {
  const l = look(theme, state);
  return {
    ...insideStroke(theme, l.border),
    display: "flex",
    flexDirection: mobile ? "column" : "row",
    alignItems: mobile ? "stretch" : "center",
    gap: space(theme, "desktop", "component/md"),
    padding: `${space(theme, "desktop", "component/md")} ${space(theme, "desktop", "component/lg")}`,
    borderRadius: corner(theme, "sm"),
    background: l.background,
    overflow: "hidden",
    boxSizing: "border-box",
    "& .content": {
      display: "flex",
      flex: "1 1 auto",
      gap: space(theme, "desktop", "component/sm"),
      minWidth: 0,
    },
    "& .mark": {
      flex: "0 0 16px",
      height: 20,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: c(theme, "icon/primary"),
    },
    "& .halo": {
      width: 12,
      height: 12,
      padding: 2,
      boxSizing: "border-box",
      borderRadius: corner(theme, "full"),
      background: l.halo ? c(theme, l.halo) : undefined,
    },
    "& .dot": {
      display: "block",
      width: 8,
      height: 8,
      borderRadius: corner(theme, "full"),
      background: l.dot ? c(theme, l.dot) : undefined,
    },
    "& .text": {
      display: "flex",
      flexDirection: "column",
      gap: space(theme, "desktop", "component/xs"),
      flex: "1 1 auto",
      minWidth: 0,
      color: c(theme, "text/primary"),
      overflowWrap: "anywhere",
    },
    "& .title": { ...textStyle(theme, "Text/SM/Semibold"), margin: 0 },
    "& .body": { ...textStyle(theme, "Text/XS/Regular"), margin: 0 },
    "& .action": { flex: "0 0 auto", alignSelf: mobile ? "flex-start" : "center" },
  };
});

/**
 * A full-width strip at the top of a record that says what state it is in, most often what a
 * WizPilot agent is doing with it: Success, Warning or Error, with an optional action. It stays
 * until the state changes; show one at a time, the most severe state winning.
 *
 * It's a polite `role="status"` region (pass `role="alert"` only when it appears because
 * something just failed). The banner itself isn't focusable: the action is a native button in
 * the normal tab order. For news that's over in a moment, use WizToast.
 */
export const WizAgentStatusBanner = forwardRef<HTMLDivElement, WizAgentStatusBannerProps>(
  function WizAgentStatusBanner(
    {
      state = "success",
      platform = "web",
      title,
      body,
      icon = true,
      action,
      role = "status",
      ...rest
    },
    ref,
  ) {
    const s: WizAgentStatusBannerState = ["success", "warning", "error"].includes(state)
      ? state
      : "success";
    return (
      <Root ref={ref} role={role} state={s} mobile={platform === "mobile"} {...rest}>
        <div className="content">
          {icon ? (
            <span className="mark" aria-hidden>
              {s === "warning" ? (
                <InfoSquareRoundedIcon size={16} />
              ) : (
                <span className="halo">
                  <span className="dot" />
                </span>
              )}
            </span>
          ) : null}
          <div className="text">
            <p className="title">{title}</p>
            {body !== undefined && body !== null && body !== "" ? (
              <p className="body">{body}</p>
            ) : null}
          </div>
        </div>
        {action ? (
          <WizButton
            className="action"
            variant="tertiary"
            size="sm"
            label={action.label}
            onClick={action.onClick}
          />
        ) : null}
      </Root>
    );
  },
);
