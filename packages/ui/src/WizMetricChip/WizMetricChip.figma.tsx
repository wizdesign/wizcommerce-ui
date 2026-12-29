import type { FigmaMapping } from "../_story/figma";
import { WizMetricChip } from "./WizMetricChip";
import type { WizMetricChipTrend } from "./WizMetricChip.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizMetricChip
      label={String(p.Label ?? "Gross revenue")}
      value={String(p.Value ?? "₹1.36M")}
      change={String(p.Change ?? "+12.4%")}
      trend={String(p.Trend ?? "Up").toLowerCase() as WizMetricChipTrend}
      active={p.State === "Active"}
    />
  ),
  state: (p) =>
    p.Interaction === "Hover"
      ? { hover: true }
      : p.Interaction === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
