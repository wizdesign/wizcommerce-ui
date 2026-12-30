import type { FigmaMapping } from "../_story/figma";
import { WizWeekStrip } from "./WizWeekStrip";

// Figma's strip runs SUN 26 … SAT 01 with WED 29 as Today selected: 26 July 2026 is such a week.
// Layout=Phone isn't a prop in code: a pager strip switches by itself below 388 px, so the
// mapping gives it Figma's 343 px. `Month` follows the day in the middle ("July 2026").
const mapping: FigmaMapping = {
  render: (p) => {
    const phone = p.Layout === "Phone";
    return (
      <WizWeekStrip
        style={{ width: phone ? 343 : "fit-content" }}
        weekStart={new Date(2026, 6, 26)}
        selected={new Date(2026, 6, 29)}
        today={new Date(2026, 6, 29)}
        pager={phone || p["Show pager"] === true}
      />
    );
  },
};
export default mapping;
