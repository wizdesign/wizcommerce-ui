import type { FigmaMapping } from "../_story/figma";
import { WizKeyValueRow } from "./WizKeyValueRow";

const mapping: FigmaMapping = {
  render: (p) => (
    <dl style={{ margin: 0, width: "100%" }}>
      <WizKeyValueRow label={String(p.Label)} value={String(p.Value)} />
    </dl>
  ),
};
export default mapping;
