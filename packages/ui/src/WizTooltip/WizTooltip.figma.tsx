import type { FigmaMapping } from "../_story/figma";
import { WizTooltipBubble } from "./WizTooltip";
import type { WizTooltipSize } from "./WizTooltip.types";

const mapping: FigmaMapping = {
  render: (p) => <WizTooltipBubble text={String(p.Text)} size={p.Size as WizTooltipSize} />,
};
export default mapping;
