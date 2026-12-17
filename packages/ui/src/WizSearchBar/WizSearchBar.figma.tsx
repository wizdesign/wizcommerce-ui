import type { FigmaMapping } from "../_story/figma";
import { WizSearchBar } from "./WizSearchBar";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizSearchBar
      size={p.Size === "sm" ? "sm" : "md"}
      placeholder={String(p.Placeholder)}
      value={p.State === "filled" ? String(p.Value) : ""}
      onValueChange={() => {}}
      disabled={p.State === "disabled"}
      // Image suggestion: the old ImageSuggestion=false variants, or the boolean turned off.
      onImageSearch={
        p.ImageSuggestion === "true" && p["Image suggestion"] !== false ? () => {} : undefined
      }
    />
  ),
  state: (p) =>
    p.State === "hover"
      ? { hover: true }
      : p.State === "focused"
        ? { focusWithin: true }
        : undefined,
};
export default mapping;
