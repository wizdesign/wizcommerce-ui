import type { FigmaMapping } from "../_story/figma";
import { WizActionChip } from "./WizActionChip";
import type { WizActionChipAction } from "./WizActionChip.types";

const ACTION: Record<string, [WizActionChipAction, string]> = {
  ViewSimilar: ["view-similar", "View similar label"],
  AddNote: ["add-note", "Add note label"],
  Variants: ["variants", "Variants label"],
};

const mapping: FigmaMapping = {
  render: (p) => {
    const [action, labelProp] = ACTION[String(p.Action)]!;
    return (
      <WizActionChip
        action={action}
        label={String(p[labelProp])}
        size={p.Size as "sm" | "md"}
        selected={p.State === "Selected"}
        disabled={p.State === "Disabled"}
        leadingIcon={p["Leading Icon"] === "True"}
        trailingIcon={p["Trailing Icon"] === "True"}
        iconOnly={p["Icon Only"] === "True"}
      />
    );
  },
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Pressed"
        ? { active: true }
        : p.State === "Focus"
          ? { focusVisible: true }
          : undefined,
};
export default mapping;
