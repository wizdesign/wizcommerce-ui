import type { FigmaMapping } from "../_story/figma";
import { WizStepper } from "./WizStepper";

const mapping: FigmaMapping = {
  render: (p) => {
    const steps =
      p.Steps === "2"
        ? [String(p["Step 1 label"]), String(p["Step 2 label"])]
        : [
            String(p["Step 1 label · 4 steps"]),
            String(p["Step 2 label · 4 steps"]),
            String(p["Step 3 label · 4 steps"]),
            ...(p["Step 4"] === false ? [] : [String(p["Step 4 label · 4 steps"])]),
          ];
    // Figma's frames are drawn at their resting width (dividers 60 px), so render at content
    // width rather than stretching to the frame.
    return (
      <WizStepper
        label="Checkout"
        steps={steps}
        current={Number(p.Current)}
        style={{ width: "fit-content" }}
      />
    );
  },
};
export default mapping;
