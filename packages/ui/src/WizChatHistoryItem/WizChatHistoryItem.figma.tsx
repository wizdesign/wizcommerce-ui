import type { FigmaMapping } from "../_story/figma";
import { WizChatHistoryItem } from "./WizChatHistoryItem";

const mapping: FigmaMapping = {
  render: (p) => (
    <ul style={{ width: 380, margin: 0, padding: 0 }}>
      <WizChatHistoryItem
        title={String(p.Title)}
        time={String(p.Time)}
        active={p.State === "Active"}
        href="#chat"
        onRename={() => {}}
        onDelete={() => {}}
      />
    </ul>
  ),
  state: (p) => (p.State === "Hover" ? { hover: true } : undefined),
};
export default mapping;
