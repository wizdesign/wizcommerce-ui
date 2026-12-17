import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizButton } from "../WizButton";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchBar } from "../WizSearchBar";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { choose, hidden, iconChoice, pick } from "../_story/controls";
import { ChevronDownIcon } from "@wizdesign/icons";

const meta: Meta<typeof WizFilterDropdown> = {
  title: "Atoms/WizFilterDropdown",
  component: WizFilterDropdown,
  argTypes: {
    label: pick(["Price", "Category", "Brand", "Under $50"]),
    subtext: choose({ "(none)": undefined, Subtext: "Subtext", "Any price": "Any price" }),
    leadingIcon: iconChoice,
    trailingIcon: iconChoice,
    menu: hidden,
    menuProps: hidden,
    children: hidden,
  },
  // The menu's rows and props are whole elements; the WithMenu and SortBy stories show them.

  args: {
    label: "Price",
    size: "md",
    shape: "square",
    trailingIcon: ChevronDownIcon,
    selected: false,
    open: false,
  },
};
export default meta;

export const Playground: StoryObj<typeof WizFilterDropdown> = {};

const categories: [string, string][] = [
  ["Bath Vanity Light", "30,269"],
  ["Chandelier", "4,926"],
  ["Athens", "818"],
  ["Accessories", "246"],
  ["Bella", "220"],
  ["Ballston Urban", "134"],
];

/**
 * Figma State=Open: the trigger opens a Filter WizDropdownMenu 8 px below it. Rows toggle;
 * Apply closes. Escape, Tab or a click outside also close it.
 */
export const WithMenu: StoryObj<typeof WizFilterDropdown> = {
  render: function WithMenu() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [picked, setPicked] = useState<string[]>(["Chandelier"]);
    const shown = categories.filter(([l]) => l.toLowerCase().includes(query.toLowerCase()));
    return (
      <div style={{ height: 520 }}>
        <WizFilterDropdown
          label="Category"
          size="md"
          trailingIcon={ChevronDownIcon}
          selected={picked.length > 0}
          aria-label={picked.length ? `Category: ${picked.join(", ")}` : "Category"}
          open={open}
          onOpenChange={setOpen}
          menuProps={{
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
                <WizButton label="Apply" onClick={() => setOpen(false)} />
              </>
            ),
          }}
        >
          {shown.map(([label, count]) => (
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
          ))}
        </WizFilterDropdown>
      </div>
    );
  },
};

/** A single choice, uncontrolled: picking a row closes the menu through `close`. */
export const SortBy: StoryObj<typeof WizFilterDropdown> = {
  render: function SortBy() {
    const sorts = ["New arrivals", "Name: A to Z", "Price: low to high", "Best sellers"];
    const [sort, setSort] = useState("New arrivals");
    return (
      <div style={{ height: 260 }}>
        <WizFilterDropdown
          label={sort}
          shape="round"
          size="md"
          trailingIcon={ChevronDownIcon}
          aria-label={`Sort by: ${sort}`}
          menuProps={{ label: "Sort by" }}
        >
          {(close) =>
            sorts.map((s) => (
              <WizMenuItem
                key={s}
                leading="radio"
                checked={s === sort}
                onClick={() => {
                  setSort(s);
                  close();
                }}
              >
                {s}
              </WizMenuItem>
            ))
          }
        </WizFilterDropdown>
      </div>
    );
  },
};
