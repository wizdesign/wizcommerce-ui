import type { FigmaMapping } from "../_story/figma";
import { WizFilterTree } from "./WizFilterTree";

// Figma's preset rows: Gifts › Beauty & Wellness › Lip Balm, each "(1)".
const items = [
  {
    id: "gifts",
    label: "Gifts",
    count: 1,
    children: [
      {
        id: "beauty",
        label: "Beauty & Wellness",
        count: 1,
        children: [{ id: "lip-balm", label: "Lip Balm", count: 1 }],
      },
    ],
  },
];

const mapping: FigmaMapping = {
  render: (p) => {
    const open = p.State === "Expanded";
    return (
      <WizFilterTree
        label="Category"
        style={{ width: 256 }}
        items={items}
        expanded={open ? ["gifts", "beauty"] : []}
        checked={open ? ["lip-balm"] : []}
      />
    );
  },
};
export default mapping;
