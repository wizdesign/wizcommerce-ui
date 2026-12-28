import type { FigmaMapping } from "../_story/figma";
import { WizColumnListItem } from "./WizColumnListItem";

const mapping: FigmaMapping = {
  render: (p) => (
    <ul style={{ width: 480, margin: 0, padding: 0 }}>
      <WizColumnListItem
        name={String(p["Column name"])}
        checked={p.Checked !== "Off"}
        locked={p.Checked === "Locked"}
        onCheckedChange={() => {}}
        pinned={p.Pinned === true}
        onPinnedChange={p["Show pin"] === false ? undefined : () => {}}
        dragging={p.State === "Dragging"}
        onMove={() => {}}
      />
    </ul>
  ),
  state: (p) =>
    // Only the row is hovered and only its checkbox focused, as with a real pointer and Tab:
    // forcing the state on everything would also light up the checkbox, handle and pin.
    p.State === "Hover"
      ? { hover: "li" }
      : p.State === "Focus"
        ? { focusVisible: "input", focusWithin: "li" }
        : undefined,
};
export default mapping;
