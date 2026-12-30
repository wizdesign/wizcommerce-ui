"use client";

import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { DotsVerticalIcon } from "@wizdesign/icons/DotsVerticalIcon";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import { color as c, corner, ease, space, textStyle } from "../theme";
import { WizAvatar } from "../WizAvatar";
import { WizButton } from "../WizButton";
import { WizDropdownMenu } from "../WizDropdownMenu";
import { WizMenuItem } from "../WizMenuItem";
import type { WizNoteItemProps } from "./WizNoteItem.types";

const Root = styled("li")(({ theme }) => ({
  position: "relative",
  display: "flex",
  alignItems: "flex-start",
  gap: space(theme, "desktop", "component/md"),
  listStyle: "none",
  margin: 0,
  padding: 0,
  minWidth: 0,
  boxSizing: "border-box",

  // State=Focus: a 2 px ring 8 px outside the note while its menu button has keyboard focus.
  // The ring stands in for the button's own ring, so that one is hidden.
  "&:has(.menu:focus-visible)::before": {
    content: '""',
    position: "absolute",
    inset: -8,
    border: `2px solid ${c(theme, "border/focus")}`,
    borderRadius: corner(theme, "sm"),
    pointerEvents: "none",
  },
  "& .menu:focus-visible::before": { content: "none" },

  "& .avatar": { flex: "none", display: "flex" },
  "& .content": {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: space(theme, "desktop", "component/md"),
  },
  "& .header": {
    display: "flex",
    flexDirection: "column",
    gap: space(theme, "desktop", "component/xs"),
  },
  "& .author": {
    ...textStyle(theme, "Text/SM/Medium"),
    color: c(theme, "text/primary"),
    margin: 0,
  },
  "& .meta": {
    ...textStyle(theme, "Text/XS/Regular"),
    color: c(theme, "text/tertiary"),
    display: "flex",
    flexWrap: "wrap",
    gap: space(theme, "desktop", "component/xs"),
  },
  "& .noteRow": {
    display: "flex",
    alignItems: "flex-start",
    gap: space(theme, "desktop", "component/sm"),
  },
  "& .note": {
    ...textStyle(theme, "Text/MD/Regular"),
    color: c(theme, "text/primary"),
    flex: 1,
    minWidth: 0,
    margin: 0,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },

  // The menu keeps its space in Default so the note never reflows; it shows on hover, while
  // focus is inside the note, and while its popup is open. Touch has no hover: always shown.
  "& .menu": {
    flex: "none",
    borderRadius: 0,
    opacity: 0,
    transition: ease(theme, "opacity"),
  },
  "&:hover .menu, &:focus-within .menu, & .menu[aria-expanded='true']": { opacity: 1 },
  "@media (hover: none)": { "& .menu": { opacity: 1 } },

  // State=Editing: the note in a box with Cancel and Save beside it.
  "& .field": {
    flex: 1,
    minWidth: 0,
    display: "flex",
    boxSizing: "border-box",
    padding: `${space(theme, "desktop", "component/sm")} ${space(theme, "desktop", "component/md")}`,
    background: c(theme, "background/surface"),
    border: `1px solid ${c(theme, "border/focus")}`,
    borderRadius: corner(theme, "xs"),
    cursor: "text",
  },
  "& .field textarea": {
    ...textStyle(theme, "Text/MD/Regular"),
    color: c(theme, "text/primary"),
    flex: 1,
    minWidth: 0,
    margin: 0,
    padding: 0,
    border: 0,
    outline: "none",
    background: "transparent",
    resize: "none",
    overflow: "hidden",
    display: "block",
  },
  "& .actions": {
    flex: "none",
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/xs"),
  },
  "& .actions button": { borderRadius: 0 },
}));

/** Grows the textarea with its text, so the box hugs the note like Figma's field. */
function fit(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * One note in a notes list (Figma WizNoteItem): avatar, author, timestamp and the note, with an
 * Edit / Delete menu on hover or focus for the viewer's own notes. Editing turns the note into a
 * field with Cancel and Save. Put the notes in a `<ul aria-label="Customer notes">`, newest
 * first.
 */
export const WizNoteItem = forwardRef<HTMLLIElement, WizNoteItemProps>(function WizNoteItem(
  {
    author,
    timestamp,
    dateTime,
    note,
    edited = false,
    avatar,
    onEdit,
    onDelete,
    editing = false,
    onSave,
    onCancel,
    menuLabel = "Note options",
    fieldLabel = "Edit note",
    ...rest
  },
  ref,
) {
  const menuId = useId();
  const rootRef = useRef<HTMLLIElement | null>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState(note);
  const wasEditing = useRef(editing);
  const hasMenu = Boolean(onEdit || onDelete);

  // Edit puts focus in the field with the caret at the end; Save or Cancel returns it to the
  // menu button, but only if focus was lost (on body) or is still in this note. When another
  // note opens for editing in the same update, its field keeps focus.
  useLayoutEffect(() => {
    if (editing && !wasEditing.current) {
      setDraft(note);
      const el = fieldRef.current;
      if (el) {
        el.value = note;
        fit(el);
        el.focus();
        el.setSelectionRange(note.length, note.length);
      }
    } else if (!editing && wasEditing.current) {
      const active = document.activeElement;
      const lost = !active || active === document.body;
      if (lost || rootRef.current?.contains(active)) menuRef.current?.focus();
    }
    wasEditing.current = editing;
  }, [editing, note]);

  useEffect(() => {
    if (editing) fit(fieldRef.current);
  }, [editing, draft]);

  const pick = (action?: () => void) => {
    setMenuOpen(false);
    action?.();
  };

  const onFieldKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onCancel?.();
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSave?.(draft);
    }
  };

  return (
    <Root
      ref={(el: HTMLLIElement | null) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      {...rest}
    >
      <span className="avatar">
        {avatar ?? <WizAvatar name={author} size="md" decorative />}
      </span>
      <div className="content">
        <div className="header">
          <p className="author">{author}</p>
          <span className="meta">
            <time dateTime={dateTime}>{timestamp}</time>
            {edited ? <span>· Edited</span> : null}
          </span>
        </div>
        {editing ? (
          <div className="noteRow">
            {/* Click anywhere in the box to place the caret. */}
            <div
              className="field"
              onMouseDown={(e) => {
                if (e.target !== fieldRef.current) {
                  e.preventDefault();
                  fieldRef.current?.focus();
                }
              }}
            >
              <textarea
                ref={fieldRef}
                rows={1}
                aria-label={fieldLabel}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onFieldKeyDown}
              />
            </div>
            <span className="actions">
              <WizButton
                variant="secondary"
                size="sm"
                iconOnly
                iconLeft={XIcon}
                aria-label="Cancel edit"
                onClick={() => onCancel?.()}
              />
              <WizButton
                variant="primary"
                size="sm"
                iconOnly
                iconLeft={CheckIcon}
                aria-label="Save note"
                onClick={() => onSave?.(draft)}
              />
            </span>
          </div>
        ) : (
          <div className="noteRow">
            <p className="note">{note}</p>
            {hasMenu ? (
              <>
                <WizButton
                  ref={menuRef}
                  className="menu"
                  variant="primary"
                  surface="inverse"
                  size="sm"
                  iconOnly
                  iconLeft={DotsVerticalIcon}
                  aria-label={menuLabel}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-controls={menuOpen ? menuId : undefined}
                  onClick={() => setMenuOpen((o) => !o)}
                />
                <WizDropdownMenu
                  id={menuId}
                  label={menuLabel}
                  open={menuOpen}
                  anchorEl={menuRef.current}
                  placement="bottom-end"
                  onClose={() => setMenuOpen(false)}
                >
                  {onEdit ? (
                    <WizMenuItem icon={PencilIcon} onClick={() => pick(onEdit)}>
                      Edit
                    </WizMenuItem>
                  ) : null}
                  {onDelete ? (
                    <WizMenuItem
                      icon={TrashIcon}
                      tone="destructive"
                      onClick={() => pick(onDelete)}
                    >
                      Delete
                    </WizMenuItem>
                  ) : null}
                </WizDropdownMenu>
              </>
            ) : null}
          </div>
        )}
      </div>
    </Root>
  );
});
