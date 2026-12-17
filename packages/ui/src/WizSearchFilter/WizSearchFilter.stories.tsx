import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchFilter } from "./WizSearchFilter";

const columns = ["Status", "Owner", "Channel", "Created"];

const meta: Meta<typeof WizSearchFilter> = {
  title: "Molecules/WizSearchFilter",
  component: WizSearchFilter,
  args: { placeholder: "Search products", filtersApplied: 0 },
  argTypes: { children: { control: false } },
  render: (args) => (
    <WizSearchFilter {...args} style={{ width: 280 }}>
      {columns.map((col) => (
        <WizMenuItem key={col} leading="checkbox">
          {col}
        </WizMenuItem>
      ))}
    </WizSearchFilter>
  ),
};
export default meta;

/** Figma B: the search closeup, with the column-filter menu. */
export const Playground: StoryObj<typeof WizSearchFilter> = {};

/** Figma C: filter by column. Checking a column turns on the brand dot and names the count. */
export const FilterByColumn: StoryObj<typeof WizSearchFilter> = {
  render: function FilterByColumn() {
    const [on, setOn] = useState<string[]>(["Status"]);
    const [query, setQuery] = useState("");
    return (
      <div style={{ display: "grid", gap: 8, width: 280 }}>
        <WizSearchFilter
          placeholder="Search orders"
          value={query}
          onValueChange={setQuery}
          filtersApplied={on.length}
          menuProps={{ label: "Filter columns" }}
        >
          {columns.map((col) => (
            <WizMenuItem
              key={col}
              leading="checkbox"
              checked={on.includes(col)}
              onClick={() =>
                setOn((cur) =>
                  cur.includes(col) ? cur.filter((c) => c !== col) : [...cur, col],
                )
              }
            >
              {col}
            </WizMenuItem>
          ))}
        </WizSearchFilter>
        <p role="status" style={{ margin: 0, fontSize: 12 }}>
          {query ? `Searching “${query}”` : "All orders"}
          {on.length ? ` · filtered by ${on.join(", ")}` : ""}
        </p>
      </div>
    );
  },
};

/** Figma A: in a table toolbar, next to the table's title. */
export const TableToolbar: StoryObj<typeof WizSearchFilter> = {
  render: () => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        width: 560,
      }}
    >
      <strong style={{ fontSize: 16 }}>Orders</strong>
      <WizSearchFilter placeholder="Search orders" filtersApplied={2} style={{ width: 240 }}>
        {columns.map((col) => (
          <WizMenuItem key={col} leading="checkbox" checked={col !== "Created"}>
            {col}
          </WizMenuItem>
        ))}
      </WizSearchFilter>
    </div>
  ),
};
