import type { FigmaMapping } from "../_story/figma";
import { WizCoachmark } from "./WizCoachmark";

const noop = () => {};

const mapping: FigmaMapping = {
  render: (p) => {
    if (p.Type === "Source label") {
      return <WizCoachmark type="source" source={String(p.Source)} />;
    }
    // Figma's Meta is the text "1 / 3".
    const [step, steps] = String(p.Meta)
      .split("/")
      .map((n) => Number(n.trim()));
    return (
      <WizCoachmark
        title={String(p.Title)}
        body={String(p.Body)}
        step={step}
        steps={steps}
        onNext={noop}
        onDismiss={noop}
      />
    );
  },
};
export default mapping;
