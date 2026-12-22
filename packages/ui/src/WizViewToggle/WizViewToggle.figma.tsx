import { LayoutGridIcon } from "@wizdesign/icons/LayoutGridIcon";
import { ListViewIcon } from "@wizdesign/icons/ListViewIcon";
import type { FigmaMapping } from "../_story/figma";
import { WizViewToggle } from "./WizViewToggle";
import type { WizViewToggleItem } from "./WizViewToggle.types";

// The items each Figma Type draws.
const ITEMS: Record<string, WizViewToggleItem[]> = {
  Icon: [
    { value: "grid", label: "Grid view", icon: LayoutGridIcon },
    { value: "list", label: "List view", icon: ListViewIcon },
  ],
  Text: ["All", "Open", "Packed", "Shipped", "Closed"].map((l) => ({ value: l, label: l })),
  Segmented: ["Scheduled", "Test runs"].map((l) => ({ value: l, label: l })),
};

const mapping: FigmaMapping = {
  render: (p) => {
    const items = ITEMS[String(p.Type)] ?? ITEMS.Icon!;
    return (
      <WizViewToggle
        aria-label="View"
        type={String(p.Type).toLowerCase() as "icon" | "text" | "segmented"}
        size={p.Size as "md" | "sm"}
        items={items}
        // Every variant's default Items slot presses the first item.
        value={items[0]?.value}
      />
    );
  },
};
export default mapping;
