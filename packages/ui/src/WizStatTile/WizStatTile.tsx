"use client";

import { createContext, forwardRef, useContext } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, space, textStyle, visuallyHidden } from "../theme";
import type {
  WizStatTileGroupProps,
  WizStatTileProps,
  WizStatTileStatus,
} from "./WizStatTile.types";

const DOT = {
  success: "success/main",
  warning: "warning/main",
  error: "error/main",
} as const;

/** True inside a WizStatTileGroup, so each tile renders as a list item. */
const InGroup = createContext(false);

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: space(theme, "desktop", "component/md"),
  boxSizing: "border-box",
  minWidth: 0,
  // Figma's content starts 17 px in: a full 16 px padding inside the 1 px border.
  padding: space(theme, "desktop", "component/lg"),
  background: c(theme, "background/surface"),
  border: `1px solid ${c(theme, "border/hairline")}`,
  borderRadius: corner(theme, "sm"),
  listStyle: "none",
  margin: 0,

  "& .header": {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    alignSelf: "stretch",
    minWidth: 0,
  },
  "& .label": {
    ...textStyle(theme, "Text/XS/Medium"),
    color: c(theme, "text/secondary"),
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& .value": {
    ...textStyle(theme, "Display/SM/Book"),
    color: c(theme, "text/primary"),
    whiteSpace: "nowrap",
  },
  "& .sr": visuallyHidden,
}));

const Dot = styled("span")<{ tone: WizStatTileStatus }>(({ theme, tone }) => ({
  width: 8,
  height: 8,
  flex: "none",
  borderRadius: corner(theme, "full"),
  background: c(theme, DOT[tone] ?? DOT.success),
}));

/**
 * A small count with a status dot. Not interactive. Put two to four in a WizStatTileGroup to show
 * how a set splits by status; each tile reads "Completed, 39".
 */
export const WizStatTile = forwardRef<HTMLElement, WizStatTileProps>(function WizStatTile(
  { label, value, status = "success", title, ...rest },
  ref,
) {
  const inGroup = useContext(InGroup);
  const tone = status in DOT ? status : "success";
  return (
    <Root as={inGroup ? "li" : "div"} ref={ref as never} {...(rest as object)}>
      <span className="header">
        <Dot tone={tone} aria-hidden="true" />
        <span className="label" title={title ?? label}>
          {label}
        </span>
      </span>
      <span className="sr">, </span>
      <span className="value">{value}</span>
    </Root>
  );
});

const Group = styled("ul")(({ theme }) => ({
  display: "flex",
  // Fill the row: the tiles share it equally.
  width: "100%",
  boxSizing: "border-box",
  gap: space(theme, "desktop", "component/lg"),
  margin: 0,
  padding: 0,
  listStyle: "none",
  "& > li": { flex: "1 1 0" },
}));

/** A labelled list of WizStatTiles that share a row equally, e.g. "Orders by status". */
export const WizStatTileGroup = forwardRef<HTMLUListElement, WizStatTileGroupProps>(
  function WizStatTileGroup({ label, children, ...rest }, ref) {
    return (
      // role="list" isn't redundant: Safari with VoiceOver drops list semantics from a <ul> with
      // list-style: none, and with them the list's name. Keep it.
      <Group ref={ref} role="list" aria-label={label} {...rest}>
        <InGroup.Provider value>{children}</InGroup.Provider>
      </Group>
    );
  },
);
