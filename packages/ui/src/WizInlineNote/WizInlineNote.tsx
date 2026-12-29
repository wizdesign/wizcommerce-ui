"use client";

import { forwardRef, useState } from "react";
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

// Measured from the Figma variants (53776:42724). Note: 4 / 8 / 4 / 16 collapsed (the 32 px
// delete button sets the 40 px row), 8 / 8 / 8 / 16 expanded. Alert: 8 / 16 / 8 / 16. Expanded
// notes put the delete button straight after the text (Figma's 537 px content = no gap), so the
// wrapped text gets those 8 px back.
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
    alignItems: open ? "flex-start" : "center",
    gap: open ? 0 : sm,
    boxSizing: "border-box",
    width: "100%",
    minHeight: 40,
    padding: alert ? `${sm} ${lg}` : `${open ? sm : xs} ${sm} ${open ? sm : xs} ${lg}`,
    background: color(theme, alert ? "warning/bg" : "background/surface"),
    "& .sr": visuallyHidden,
    "& .lead > svg": {
      flexShrink: 0,
      color: color(theme, alert ? "warning/text" : "icon/primary"),
    },
  };
});

const Content = styled("div", { shouldForwardProp: omitProps("open") })<{ open: boolean }>(
  ({ theme, open }) => ({
    display: "flex",
    flex: "1 1 auto",
    minWidth: 0,
    alignItems: open ? "flex-start" : "center",
    gap: space(theme, "desktop", "component/sm"),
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
  }),
);

// The whole note is always in the DOM; collapsed, CSS cuts it to one line so screen readers still
// read all of it.
const Text = styled("p", { shouldForwardProp: omitProps("open") })<{ open: boolean }>(
  ({ theme, open }) => ({
    ...textStyle(theme, "Text/SM/Medium"),
    flex: "1 1 auto",
    minWidth: 0,
    margin: 0,
    color: color(theme, "text/primary"),
    ...(open
      ? { overflowWrap: "anywhere" }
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
    const open = !!(expanded ?? own);
    const toggle = () => {
      if (expanded === undefined) setOwn(!open);
      onExpandedChange?.(!open);
    };
    const Icon = kind === "alert" ? AlertTriangleIcon : FileIcon;

    return (
      <Root
        ref={ref}
        kind={kind}
        open={open}
        role={kind === "alert" ? "status" : undefined}
        {...rest}
      >
        <Content className="lead" open={open}>
          <Icon size={24} aria-hidden />
          <Body open={open}>
            <Text open={open}>{children}</Text>
            {kind === "note" && showMore ? (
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
