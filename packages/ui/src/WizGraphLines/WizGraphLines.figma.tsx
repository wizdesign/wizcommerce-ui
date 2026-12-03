import type { FigmaMapping } from "../_story/figma";
import { WizGraphLines } from "./WizGraphLines";
import type { WizGraphLinesProps } from "./WizGraphLines.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizGraphLines
      trend={String(p.Trend).toLowerCase() as WizGraphLinesProps["trend"]}
      tone={String(p.Tone).toLowerCase() as WizGraphLinesProps["tone"]}
    />
  ),
};
export default mapping;
