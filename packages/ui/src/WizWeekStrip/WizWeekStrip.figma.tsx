import type { FigmaMapping } from "../_story/figma";
import { WizWeekStrip } from "./WizWeekStrip";

// Figma's strip runs SUN 26 … SAT 01 with WED 29 as Today selected: 26 July 2026 is such a week.
const mapping: FigmaMapping = {
  render: (p) => (
    <WizWeekStrip
      style={{ width: "fit-content" }}
      weekStart={new Date(2026, 6, 26)}
      selected={new Date(2026, 6, 29)}
      today={new Date(2026, 6, 29)}
      pager={p["Show pager"] === true}
    />
  ),
};
export default mapping;
