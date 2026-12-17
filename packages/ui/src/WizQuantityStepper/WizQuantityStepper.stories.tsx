import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizQuantityStepper } from "./WizQuantityStepper";

const meta: Meta<typeof WizQuantityStepper> = {
  title: "Molecules/WizQuantityStepper",
  component: WizQuantityStepper,
  args: {
    productName: "Sofa set",
    defaultValue: 0,
    min: 12,
    step: 12,
    size: "md",
    shape: "square",
    readOnly: false,
  },
};
export default meta;

/** Starts at Add; the first tap adds the minimum (12), then + and − step by a pack of 12. */
export const Playground: StoryObj<typeof WizQuantityStepper> = {};

/** Figma A–D: product rows, each with its own minimum. */
export const ProductList: StoryObj<typeof WizQuantityStepper> = {
  render: function ProductList() {
    const rows = [
      { name: "Sofa set with 4 chairs", min: 1 },
      { name: "Dining table with 6 chairs", min: 12 },
      { name: "Bookshelf with 5 shelves", min: 12 },
    ];
    const [qty, setQty] = useState<Record<string, number>>({
      "Dining table with 6 chairs": 12,
      "Bookshelf with 5 shelves": 36,
    });
    return (
      <div style={{ display: "grid", gap: 16, width: 420 }}>
        {rows.map((r) => (
          <div
            key={r.name}
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
          >
            <span style={{ fontSize: 14 }}>{r.name}</span>
            <WizQuantityStepper
              productName={r.name}
              size="md"
              min={r.min}
              step={r.min}
              value={qty[r.name] ?? 0}
              onValueChange={(v) => setQty({ ...qty, [r.name]: v })}
            />
          </div>
        ))}
      </div>
    );
  },
};

/** Shape=Round, for the PDP (md only). */
export const Round: StoryObj<typeof WizQuantityStepper> = {
  args: { shape: "round", defaultValue: 24 },
};

/** Show variants added (md Square). */
export const VariantsAdded: StoryObj<typeof WizQuantityStepper> = {
  args: { defaultValue: 24, variantsAdded: "2/8 added" },
};

/** State=Read-only, e.g. on a placed order. */
export const ReadOnly: StoryObj<typeof WizQuantityStepper> = {
  args: { readOnly: true, defaultValue: 24, size: "sm" },
};
