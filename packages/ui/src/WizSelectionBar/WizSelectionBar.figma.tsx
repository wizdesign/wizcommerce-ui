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
        onClear={layout === "mobile" ? undefined : noop}
        onDismiss={layout === "mobile" ? noop : undefined}
      >
        {layout === "web" ? <WizButton variant="secondary" size="md" label="Cancel" /> : null}
        {layout === "inline" ? null : (
          // A menu button: it opens a WizDropdownMenu of carts (closed in the Figma frame).
          <WizButton
            size="md"
            label="Add to cart"
            iconRight={ChevronDownIcon}
            aria-haspopup="menu"
            aria-expanded={false}
          />
        )}
      </WizSelectionBar>
    );
  },
};
export default mapping;
