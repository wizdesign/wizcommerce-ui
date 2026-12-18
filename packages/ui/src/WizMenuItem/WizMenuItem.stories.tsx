import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import MenuList from "@mui/material/MenuList";
import { CopyIcon } from "@wizdesign/icons/CopyIcon";
import { FileExportIcon } from "@wizdesign/icons/FileExportIcon";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import { WizMenuItem } from "./WizMenuItem";

const meta: Meta<typeof WizMenuItem> = {
  title: "Molecules/WizMenuItem",
  component: WizMenuItem,
  args: { children: "Rename cart", icon: PencilIcon },
  // MUI's MenuItem needs a MenuList; WizDropdownMenu will provide it in apps.
  decorators: [
    (Story) => (
      <MenuList aria-label="Example" disabledItemsFocusable style={{ width: 280 }}>
        {Story()}
      </MenuList>
    ),
  ],
};
export default meta;

export const Playground: StoryObj<typeof WizMenuItem> = {};

/** Actions on an order. Arrow keys move, Enter selects; the destructive item goes last. */
export const Actions: StoryObj<typeof WizMenuItem> = {
  render: () => (
    <>
      <WizMenuItem icon={PencilIcon}>Rename cart</WizMenuItem>
      <WizMenuItem icon={CopyIcon} description="Copies the line with its options">
        Duplicate line item
      </WizMenuItem>
      <WizMenuItem icon={FileExportIcon} submenu aria-expanded={false}>
        Export
      </WizMenuItem>
      <WizMenuItem icon={TrashIcon} tone="destructive">
        Remove from cart
      </WizMenuItem>
    </>
  ),
};

const sorts = ["Price: low to high", "Price: high to low", "Newest"];

/** Pick one value: Leading=Radio. */
export const Choices: StoryObj<typeof WizMenuItem> = {
  render: function Choices() {
    const [sort, setSort] = useState(sorts[0]);
    return (
      <>
        {sorts.map((s) => (
          <WizMenuItem key={s} leading="radio" checked={s === sort} onClick={() => setSort(s)}>
            {s}
          </WizMenuItem>
        ))}
      </>
    );
  },
};

const finishes = [
  ["Brass", 24],
  ["Chrome", 18],
  ["Matte black", 7],
] as const;

/** Filter by several values: Leading=Checkbox with a count. */
export const Filters: StoryObj<typeof WizMenuItem> = {
  render: function Filters() {
    const [on, setOn] = useState<string[]>(["Brass"]);
    return (
      <>
        {finishes.map(([f, n]) => (
          <WizMenuItem
            key={f}
            leading="checkbox"
            count={n}
            checked={on.includes(f)}
            onClick={() => setOn((v) => (v.includes(f) ? v.filter((x) => x !== f) : [...v, f]))}
          >
            {f}
          </WizMenuItem>
        ))}
      </>
    );
  },
};

/** Tiles: the muted square by default; `tileBackground={false}` for coloured file icons. */
export const Tiles: StoryObj<typeof WizMenuItem> = {
  render: () => (
    <>
      <WizMenuItem leading="tile" icon={FileExportIcon} description="Spreadsheet of every line">
        Export as CSV
      </WizMenuItem>
      <WizMenuItem
        leading="tile"
        icon={FileExportIcon}
        tileBackground={false}
        description="Without the tile background"
      >
        Export as PDF
      </WizMenuItem>
    </>
  ),
};
