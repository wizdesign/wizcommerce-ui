import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import type { FigmaMapping } from "../_story/figma";
import { WizButton } from "../WizButton";
import { WizSelectionBar } from "./WizSelectionBar";

const noop = () => {};
const widths = { Web: 600, Inline: 560, Mobile: 362 } as const;

const mapping: FigmaMapping = {
  render: (p) => {
    const state = (p.State as keyof typeof widths) ?? "Web";
    const layout = state.toLowerCase() as "web" | "inline" | "mobile";
    return (
      <WizSelectionBar
        style={{ width: widths[state] }}
        layout={layout}
        count={2}
        countLabel={String(state === "Inline" ? p["Count · Inline"] : p.Count)}
        clearLabel="Clear Selection"
        onClear={layout === "mobile" ? undefined : noop}
        onDismiss={layout === "mobile" ? noop : undefined}
      >
        {layout === "web" ? <WizButton variant="secondary" size="md" label="Cancel" /> : null}
        {layout === "inline" ? null : (
          <WizButton size="md" label="Add to cart" iconRight={ChevronDownIcon} />
        )}
      </WizSelectionBar>
    );
  },
};
export default mapping;
