import type { FigmaMapping } from "../_story/figma";
import { WizCalendarDay } from "./WizCalendarDay";

const RANGE = { "Range start": "start", "In range": "middle", "Range end": "end" } as const;

const mapping: FigmaMapping = {
  render: (p) => {
    const s = String(p.State);
    return (
      <WizCalendarDay
        date={String(p.Date)}
        aria-label="Thursday, 12 Nov, 2026"
        selected={s === "Selected" || s === "Today selected"}
        today={s === "Today" || s === "Today selected"}
        range={RANGE[s as keyof typeof RANGE]}
        outsideMonth={s === "Outside month"}
        disabled={s === "Disabled"}
        focused={p.Focused === true}
      />
    );
  },
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
