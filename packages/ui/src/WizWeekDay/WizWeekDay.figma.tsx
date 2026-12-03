import type { FigmaMapping } from "../_story/figma";
import { WizWeekDay } from "./WizWeekDay";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizWeekDay
      weekday={String(p.Weekday)}
      date={String(p.Date)}
      aria-label="Sunday, 26 November"
      selected={p.State === "Selected" || p.State === "Today selected"}
      today={p.State === "Today" || p.State === "Today selected"}
      disabled={p.State === "Disabled"}
    />
  ),
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
