import type { FigmaMapping } from "../_story/figma";
import { WizStepperDot } from "./WizStepperDot";
import type { WizStepperDotProps } from "./WizStepperDot.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizStepperDot
      state={String(p.State).toLowerCase() as WizStepperDotProps["state"]}
      color={String(p.Color).toLowerCase() as WizStepperDotProps["color"]}
    />
  ),
};
export default mapping;
