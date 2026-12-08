"use client";

import { forwardRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, insideStroke, omitProps, textStyle } from "../theme";
import type { PaletteToken, TextStyleName } from "../theme";
import { UserIcon } from "../icons/generated/UserIcon";
import type { WizAvatarColor, WizAvatarProps, WizAvatarSize } from "./WizAvatar.types";

const SIZE: Record<WizAvatarSize, { px: number; text: TextStyleName; icon: number }> = {
  xs: { px: 20, text: "Text/2XS/Medium", icon: 16 },
  sm: { px: 28, text: "Text/2XS/Medium", icon: 16 },
  md: { px: 36, text: "Text/XS/Medium", icon: 20 },
  lg: { px: 44, text: "Text/SM/Medium", icon: 24 },
};
const TONE: Record<WizAvatarColor, [bg: PaletteToken, fg: PaletteToken]> = {
  green: ["success/bg", "success/dark"],
  red: ["error/bg", "error/dark"],
  yellow: ["warning/bg", "warning/dark"],
  purple: ["secondary/bg", "secondary/dark"],
  blue: ["info/bg", "info/dark"],
};
const COLORS = Object.keys(TONE) as WizAvatarColor[];

/** "Tanya Thomas" → "TT"; "Priya" → "P". */
export function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}
/** The same name always gets the same colour. */
export function colorFrom(name: string): WizAvatarColor {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length]!;
}

type Kind = "initials" | "icon" | "image";
const Root = styled("span", { shouldForwardProp: omitProps("size", "kind", "tone") })<{
  size: WizAvatarSize;
  kind: Kind;
  tone: WizAvatarColor;
}>(({ theme, size, kind, tone }) => {
  const s = SIZE[size] ?? SIZE.md;
  return {
    ...(kind === "icon" ? insideStroke(theme, "border/strong") : {}),
    ...(kind === "image" ? insideStroke(theme, "border/hairline") : {}),
    ...textStyle(theme, s.text),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: s.px,
    height: s.px,
    overflow: "hidden",
    borderRadius: corner(theme, "full"),
    background:
      kind === "initials"
        ? c(theme, (TONE[tone] ?? TONE.green)[0])
        : kind === "icon"
          ? c(theme, "background/canvas")
          : "none",
    color:
      kind === "initials" ? c(theme, (TONE[tone] ?? TONE.green)[1]) : c(theme, "icon/primary"),
    "& img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  };
});

/**
 * A person: their photo, their initials, or a generic person icon when there's neither.
 * Not focusable; wrap it in a button if clicking it does something.
 */
export const WizAvatar = forwardRef<HTMLSpanElement, WizAvatarProps>(function WizAvatar(
  { name, initials, src, size = "md", color, decorative = false, ...rest },
  ref,
) {
  const [failed, setFailed] = useState<string | undefined>();
  const letters = (initials ?? (name ? initialsFrom(name) : "")).slice(0, 2).toUpperCase();
  const kind: Kind = src && failed !== src ? "image" : letters ? "initials" : "icon";
  const a11y =
    decorative || !name ? { "aria-hidden": true } : { role: "img", "aria-label": name };
  return (
    <Root
      ref={ref}
      size={size}
      kind={kind}
      tone={color ?? (name ? colorFrom(name) : "green")}
      {...a11y}
      {...rest}
    >
      {kind === "image" ? <img src={src} alt="" onError={() => setFailed(src)} /> : null}
      {kind === "initials" ? letters : null}
      {kind === "icon" ? <UserIcon size={(SIZE[size] ?? SIZE.md).icon} /> : null}
    </Root>
  );
});
