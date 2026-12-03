import type { FigmaMapping } from "../_story/figma";
import { WizStatusIcon } from "./WizStatusIcon";
import type { WizStatusIconProps } from "./WizStatusIcon.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizStatusIcon state={String(p.State).toLowerCase() as WizStatusIconProps["state"]} />
  ),
};
export default mapping;
