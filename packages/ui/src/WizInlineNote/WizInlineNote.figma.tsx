import type { FigmaMapping } from "../_story/figma";
import { WizInlineNote } from "./WizInlineNote";

// Figma's variants are 593 px wide; notes show the delete button.
const mapping: FigmaMapping = {
  render: (p) => (
    <div style={{ width: 593 }}>
      <WizInlineNote
        type={p.Type === "Alert" ? "alert" : "note"}
        expanded={p.Expanded === "true"}
        showMore={p["Show more"] !== false}
        onDelete={p.Type === "Alert" ? undefined : () => {}}
      >
        {String(p["Note text"] ?? "")}
      </WizInlineNote>
    </div>
  ),
};
export default mapping;
