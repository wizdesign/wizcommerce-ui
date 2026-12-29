import type { FigmaMapping } from "../_story/figma";
import { WizSearchFilter } from "./WizSearchFilter";

// Figma's instance is 200 px wide; the bar fills, the button keeps 32 px.
const mapping: FigmaMapping = {
  render: (p) => (
    <WizSearchFilter
      style={{ width: 200 }}
      placeholder="Search"
      filtersApplied={p["Filters applied"] === true ? 2 : 0}
    />
  ),
};
export default mapping;
