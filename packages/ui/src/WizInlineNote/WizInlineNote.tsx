"use client";

import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { AlertTriangleIcon } from "@wizdesign/icons/AlertTriangleIcon";
import { FileIcon } from "@wizdesign/icons/FileIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import {
  color,
  focusRing,
  insideStroke,
  omitProps,
  space,
  textStyle,
  visuallyHidden,
} from "../theme";
import { WizButton } from "../WizButton";
import type { WizInlineNoteProps } from "./WizInlineNote.types";

type Kind = NonNullable<WizInlineNoteProps["type"]>;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Measured from the Figma variants (53776:42724, republished 29 Dec). Nothing moves when a note
// opens: icon at y 8, first line at y 10, delete button at y 4. Note: 4 / 8 / 4 / 16 collapsed
// (40 px with the 32 px delete button), 4 / 8 / 8 / 16 open (84 px with two lines). Alert: 8 / 16
// / 8 / 16 and always wraps (40 px for one line, 60 for two). 8 px before the delete button.
const Root = styled("div", { shouldForwardProp: omitProps("kind", "open") })<{
  kind: Kind;
  open: boolean;
}>(({ theme, kind, open }) => {
  const xs = space(theme, "desktop", "component/xs");
  const sm = space(theme, "desktop", "component/sm");
  const lg = space(theme, "desktop", "component/lg");
  const alert = kind === "alert";
  return {
    ...insideStroke(theme, alert ? "warning/light" : "border/hairline"),
    display: "flex",
    alignItems: "flex-start",
    gap: sm,
    boxSizing: "border-box",
    width: "100%",
    minHeight: 40,
    padding: alert ? `${sm} ${lg}` : `${xs} ${sm} ${open ? sm : xs} ${lg}`,
    background: color(theme, alert ? "warning/bg" : "background/surface"),
    "& .sr": visuallyHidden,
    "& .lead > svg": {
      flexShrink: 0,
      color: color(theme, alert ? "warning/text" : "icon/primary"),
    },
  };
});

const Content = styled("div", { shouldForwardProp: omitProps("kind") })<{ kind: Kind }>(
  ({ theme, kind }) => ({
    display: "flex",
    flex: "1 1 auto",
    minWidth: 0,
    alignItems: "flex-start",
    gap: space(theme, "desktop", "component/sm"),
    // Notes: the 24 px icon sits 4 px below the delete button's top, as in Figma.
    paddingTop: kind === "note" ? space(theme, "desktop", "component/xs") : 0,
  }),
);

const Body = styled("div", { shouldForwardProp: omitProps("open") })<{ open: boolean }>(
  ({ theme, open }) => ({
    display: "flex",
    flex: "1 1 auto",
    minWidth: 0,
    flexDirection: open ? "column" : "row",
    alignItems: open ? "flex-start" : "center",
    gap: space(theme, "desktop", open ? "component/xs" : "component/sm"),
    padding: "2px 0",
  }),
);

// The whole note is always in the DOM; collapsed, CSS cuts it to one line so screen readers still
// read all of it. Open notes and alerts keep the line breaks people typed.
const Text = styled("p", { shouldForwardProp: omitProps("wrap") })<{ wrap: boolean }>(
  ({ theme, wrap }) => ({
    ...textStyle(theme, "Text/SM/Medium"),
    flex: "1 1 auto",
    minWidth: 0,
    margin: 0,
    color: color(theme, "text/primary"),
    ...(wrap
      ? { overflowWrap: "anywhere", whiteSpace: "pre-line" }
      : { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }),
  }),
);

const Toggle = styled("button")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Semibold"),
  ...focusRing(theme, { radius: "xs" }),
  flexShrink: 0,
  appearance: "none",
  border: 0,
  margin: 0,
  padding: 0,
  background: "none",
  cursor: "pointer",
  color: color(theme, "primary/text"),
  position: "relative",
  // Looks 20 px tall; clicks land across the full 40 px row (More) or at least 24 px (Less).
  "&::before": { content: '""', position: "absolute", inset: "-10px 0" },
  '&[aria-expanded="true"]::before': { inset: "-2px 0" },
}));

/**
 * A short note or warning right where it applies: on a cart line, an order row or a card. Notes
 * show one line with More to read the rest and an optional delete button; alerts use the warning
 * colours and have no actions. Fills its container; 40 px high collapsed.
 */
export const WizInlineNote = forwardRef<HTMLDivElement, WizInlineNoteProps>(
  function WizInlineNote(
    {
      children,
      type = "note",
      expanded,
      defaultExpanded = false,
      onExpandedChange,
      showMore = true,
      onDelete,
      deleteLabel = "Delete note",
      ...rest
    },
    ref,
  ) {
    const kind: Kind = type === "alert" ? "alert" : "note";
    const [own, setOwn] = useState(defaultExpanded);
    // Alerts always show their full text and ignore expanded.
    const open = kind === "note" && !!(expanded ?? own);
    const toggle = () => {
      if (expanded === undefined) setOwn(!open);
      onExpandedChange?.(!open);
    };
    const Icon = kind === "alert" ? AlertTriangleIcon : FileIcon;

    // More appears only when the collapsed line is actually cut off. Re-measured when the width,
    // the text or the fonts change; while open, Less stays.
    const textRef = useRef<HTMLParagraphElement>(null);
    const [overflowing, setOverflowing] = useState(false);
    const measure = kind === "note" && showMore && !open;
    useIsoLayoutEffect(() => {
      const el = textRef.current;
      if (!measure || !el) return;
      const check = () => setOverflowing(el.scrollWidth > el.clientWidth);
      check();
      const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(check);
      ro?.observe(el);
      const fonts = typeof document === "undefined" ? undefined : document.fonts;
      fonts?.addEventListener?.("loadingdone", check);
      return () => {
        ro?.disconnect();
        fonts?.removeEventListener?.("loadingdone", check);
      };
    }, [measure, children]);
    const showToggle = kind === "note" && showMore && (open || overflowing);

    return (
      <Root
        ref={ref}
        kind={kind}
        open={open}
        role={kind === "alert" ? "status" : undefined}
        {...rest}
      >
        <Content className="lead" kind={kind}>
          <Icon size={24} aria-hidden />
          <Body open={open || kind === "alert"}>
            <Text ref={textRef} wrap={open || kind === "alert"}>
              {children}
            </Text>
            {showToggle ? (
              // Named "Show more" / "Show less": it keeps the visible word, so voice control can say it.
              <Toggle type="button" aria-expanded={open} onClick={toggle}>
                <span className="sr">Show </span>
                {open ? "Less" : "More"}
              </Toggle>
            ) : null}
          </Body>
        </Content>
        {kind === "note" && onDelete ? (
          <WizButton
            variant="tertiary"
            size="sm"
            iconOnly
            iconLeft={TrashIcon}
            aria-label={deleteLabel}
            onClick={onDelete}
          />
        ) : null}
      </Root>
    );
  },
);
