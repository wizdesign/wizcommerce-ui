import type { FigmaMapping } from "../_story/figma";
import { WizStatTile } from "./WizStatTile";
import type { WizStatTileStatus } from "./WizStatTile.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizStatTile
      style={{ width: "100%" }}
      label={String(p.Label ?? "Completed")}
      value={String(p.Value ?? "39")}
      status={String(p.Status ?? "Success").toLowerCase() as WizStatTileStatus}
    />
  ),
};
export default mapping;
