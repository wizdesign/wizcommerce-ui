import type { FigmaMapping } from "../_story/figma";
import { WizTimelineStep } from "./WizTimelineStep";
import type { WizTimelineStepPosition } from "./WizTimelineStep.types";

const LABEL_PROP: Record<WizTimelineStepPosition, string> = {
  first: "Label · First",
  middle: "Label · Middle",
  last: "Label · Last",
};

const mapping: FigmaMapping = {
  render: (p) => {
    const position = p.Position as WizTimelineStepPosition;
    return (
      <ol role="list" style={{ margin: 0, padding: 0, width: "100%" }}>
        <WizTimelineStep position={position} label={String(p[LABEL_PROP[position]])} />
      </ol>
    );
  },
};
export default mapping;
