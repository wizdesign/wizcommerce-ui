import type { FigmaMapping } from "../_story/figma";
import { WizButton } from "./WizButton";
import type { WizButtonVariant } from "./WizButton.types";
import { ChevronRightIcon, PlusIcon } from "@wizdesign/icons";

const VARIANT: Record<string, WizButtonVariant> = {
  Primary: "primary",
  Secondary: "secondary",
  Tertiary: "tertiary",
  "Tertiary Neutral": "tertiary-neutral",
  Error: "error",
  WizPilot: "wizpilot",
  "WizPilot Ask": "wizpilot-ask",
  "WizPilot Summarize": "wizpilot-summarize",
};

const mapping: FigmaMapping = {
  render: (p) => {
    const iconOnly = p["Icon only"] === "True";
    return (
      <WizButton
        variant={VARIANT[String(p.Type)]}
        surface={p.Surface === "Inverse" ? "inverse" : "default"}
        size={p.Size as "sm" | "md" | "lg"}
        label={String(p.Label)}
        iconLeft={iconOnly || p["Icon left"] === true ? PlusIcon : undefined}
        iconRight={p["Icon right"] === true ? ChevronRightIcon : undefined}
        iconOnly={iconOnly}
        aria-label={iconOnly ? "Add" : undefined}
        disabled={p.State === "Disabled"}
        loading={p.State === "Loading"}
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
