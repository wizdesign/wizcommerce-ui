import { useId, useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon } from "@wizdesign/icons/CopyIcon";
import { DotsIcon } from "@wizdesign/icons/DotsIcon";
import { DownloadIcon } from "@wizdesign/icons/DownloadIcon";
import { NoteAddIcon } from "@wizdesign/icons/NoteAddIcon";
import { SortLinesIcon } from "@wizdesign/icons/SortLinesIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import { FilterIcon } from "@wizdesign/icons/FilterIcon";
import type { WizIconComponent } from "@wizdesign/icons";
import { fileIcon } from "../_story/fileIcon";
import { WizButton } from "../WizButton";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchBar } from "../WizSearchBar";
import { WizDropdownMenu } from "./WizDropdownMenu";
import type { WizDropdownMenuProps } from "./WizDropdownMenu.types";

const meta: Meta<typeof WizDropdownMenu> = {
  title: "Molecules/WizDropdownMenu",
  component: WizDropdownMenu,
  parameters: { layout: "padded" },
};
export default meta;

// Omit each member of the props union, so `label` stays required when there's no `header`.
type MenuProps = WizDropdownMenuProps extends infer P
  ? P extends unknown
    ? Omit<P, "open" | "anchorEl" | "onClose" | "children">
    : never
  : never;

/**
 * The trigger wiring an app needs: open state, the anchor, and aria-haspopup / aria-expanded /
 * aria-controls on the button.
 */
function Demo({
  trigger,
  icon,
  menu,
  children,
}: {
  trigger: string;
  icon?: WizIconComponent;
  /** The menu's props; a function when they need `close` (e.g. a footer's Apply). */
  menu: MenuProps | ((close: () => void) => MenuProps);
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const id = useId();
  const props = typeof menu === "function" ? menu(close) : menu;
  function close() {
    setOpen(false);
    anchor?.focus();
  }
  return (
    <div style={{ display: "inline-block", minHeight: 480 }}>
      <WizButton
        ref={setAnchor}
        variant="secondary"
        label={trigger}
        iconLeft={icon}
        // With a search or footer the popup is a dialog holding the menu.
        aria-haspopup={props.search || props.footer ? "dialog" : "menu"}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
      />
      <WizDropdownMenu
        {...props}
        id={id}
        open={open}
        anchorEl={anchor}
        onClose={() => setOpen(false)}
      >
        {children(close)}
      </WizDropdownMenu>
    </div>
  );
}

/** Actions on a cart line. Arrow keys move, Enter picks, Escape closes and returns to the button. */
export const Actions: StoryObj = {
  render: () => (
    <Demo trigger="Line actions" icon={DotsIcon} menu={{ label: "Line actions" }}>
      {(close) => (
        <>
          <WizMenuItem icon={NoteAddIcon} onClick={close}>
            Add note
          </WizMenuItem>
          <WizMenuItem icon={CopyIcon} onClick={close}>
            Duplicate line item
          </WizMenuItem>
          <WizMenuItem icon={TrashIcon} tone="destructive" onClick={close}>
            Remove from cart
          </WizMenuItem>
        </>
      )}
    </Demo>
  ),
};

const sorts: [string, string][] = [
  ["New arrivals", "Newest products first"],
  ["Name: A to Z", "Alphabetical by product name"],
  ["Price: low to high", "Cheapest first"],
  ["Price: high to low", "Most expensive first"],
];

/** A single choice: picking a row selects it and closes the menu. */
export const Choices: StoryObj = {
  render: function Render() {
    const [sort, setSort] = useState("New arrivals");
    return (
      <Demo trigger={`Sort: ${sort}`} icon={SortLinesIcon} menu={{ label: "Sort by" }}>
        {(close) =>
          sorts.map(([label, description]) => (
            <WizMenuItem
              key={label}
              leading="radio"
              description={description}
              checked={sort === label}
              onClick={() => {
                setSort(label);
                close();
              }}
            >
              {label}
            </WizMenuItem>
          ))
        }
      </Demo>
    );
  },
};

/** Export: a header names the menu; rows are compact with file pictures. */
export const Export: StoryObj = {
  render: () => (
    <Demo
      trigger="Download"
      icon={DownloadIcon}
      menu={{ header: "Download as", layout: "inset", width: 256 }}
    >
      {(close) =>
        (
          [
            ["CSV", "csv", "CSV · 88 KB"],
            ["PDF", "pdf", "PDF · 1.2 MB"],
            ["PNG", "png", "PNG · 240 KB"],
          ] as const
        ).map(([label, type, size]) => (
          <WizMenuItem
            key={label}
            leading="tile"
            tileBackground={false}
            icon={fileIcon(type)}
            description={size}
            onClick={close}
          >
            {label}
          </WizMenuItem>
        ))
      }
    </Demo>
  ),
};

const categories: [string, string][] = [
  ["Bath Vanity Light", "30,269"],
  ["Chandelier", "4,926"],
  ["Athens", "818"],
  ["Accessories", "246"],
  ["Bella", "220"],
];

/**
 * Filter: a small dialog holding the search field, the menu of rows and the footer. Focus starts
 * in the search field; ArrowDown moves into the rows and ArrowUp from the first row back; Space
 * toggles a row and keeps the popup open; Tab reaches Clear and Apply.
 */
export const Filter: StoryObj = {
  render: function Render() {
    const [query, setQuery] = useState("");
    const [picked, setPicked] = useState<string[]>(["Chandelier"]);
    const shown = categories.filter(([l]) => l.toLowerCase().includes(query.toLowerCase()));
    return (
      <Demo
        trigger={`Category${picked.length ? ` (${picked.length})` : ""}`}
        icon={FilterIcon}
        menu={(close) => ({
          label: "Category",
          width: 425,
          search: (
            <WizSearchBar
              placeholder="Search categories"
              aria-label="Search categories"
              value={query}
              onValueChange={setQuery}
            />
          ),
          footer: (
            <>
              <WizButton
                variant="tertiary-neutral"
                label="Clear"
                onClick={() => setPicked([])}
              />
              <WizButton label="Apply" onClick={close} />
            </>
          ),
        })}
      >
        {() =>
          shown.map(([label, count]) => (
            <WizMenuItem
              key={label}
              leading="checkbox"
              count={count}
              checked={picked.includes(label)}
              onClick={() =>
                setPicked((p) =>
                  p.includes(label) ? p.filter((x) => x !== label) : [...p, label],
                )
              }
            >
              {label}
            </WizMenuItem>
          ))
        }
      </Demo>
    );
  },
};

const many = Array.from({ length: 40 }, (_, i) => `Category ${i + 1}`);

/**
 * A long list never runs off the window: the rows scroll while the search and footer stay put.
 * `maxHeight` caps it lower still.
 */
export const LongList: StoryObj = {
  render: () => (
    <Demo
      trigger="Category"
      icon={FilterIcon}
      menu={(close) => ({
        label: "Category",
        width: 320,
        maxHeight: 400,
        search: <WizSearchBar placeholder="Search categories" aria-label="Search categories" />,
        footer: (
          <>
            <WizButton variant="tertiary-neutral" label="Clear" />
            <WizButton label="Apply" onClick={close} />
          </>
        ),
      })}
    >
      {() =>
        many.map((label) => (
          <WizMenuItem key={label} leading="checkbox">
            {label}
          </WizMenuItem>
        ))
      }
    </Demo>
  ),
};
