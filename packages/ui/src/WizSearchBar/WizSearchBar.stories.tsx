import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizSearchBar } from "./WizSearchBar";

const meta: Meta<typeof WizSearchBar> = {
  title: "Molecules/WizSearchBar",
  component: WizSearchBar,
  args: { placeholder: "Search products", size: "md" },
  decorators: [(Story) => <div style={{ width: 340 }}>{Story()}</div>],
};
export default meta;

export const Playground: StoryObj<typeof WizSearchBar> = {
  args: { onImageSearch: () => {} },
};

const products = ["Velvet accent chair", "Brass floor lamp", "Oak side table", "Linen cushion"];

/** Filters a list as you type and announces the count politely, without moving focus. */
export const WithResults: StoryObj<typeof WizSearchBar> = {
  render: function WithResults() {
    const [q, setQ] = useState("");
    const hits = products.filter((p) => p.toLowerCase().includes(q.toLowerCase()));
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <WizSearchBar placeholder="Search products" value={q} onValueChange={setQ} />
        <p role="status" aria-live="polite" style={{ margin: 0 }}>
          {hits.length} {hits.length === 1 ? "product" : "products"}
        </p>
        <ul style={{ margin: 0 }}>
          {hits.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    );
  },
};

/** sm for tables, toolbars and panels. No visual search at this size. */
export const Small: StoryObj<typeof WizSearchBar> = {
  args: { size: "sm", placeholder: "Search orders" },
  decorators: [(Story) => <div style={{ width: 180 }}>{Story()}</div>],
};
