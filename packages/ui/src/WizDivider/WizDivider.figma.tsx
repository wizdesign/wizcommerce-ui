import type { FigmaMapping } from "../_story/figma";
import { WizDivider } from "./WizDivider";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizDivider orientation={p.Orientation === "Vertical" ? "vertical" : "horizontal"} />
  ),
};
export default mapping;
