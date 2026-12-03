import type { Meta, StoryObj } from "@storybook/react";
import { WizCalendarDay } from "./WizCalendarDay";

const meta: Meta<typeof WizCalendarDay> = {
  title: "Atoms/WizCalendarDay",
  component: WizCalendarDay,
  args: {
    date: "20",
    "aria-label": "Friday, 20 Nov, 2026",
    selected: false,
    today: false,
    outsideMonth: false,
    focused: false,
  },
  argTypes: { range: { control: "radio", options: [undefined, "start", "middle", "end"] } },
  render: (args) => (
    <div role="grid" aria-label="November 2026">
      <div role="row">
        <WizCalendarDay {...args} />
      </div>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizCalendarDay> = {};

/** A week row with a selected range (the date picker molecule adds the grid's keyboard moves). */
export const RangeRow: StoryObj<typeof WizCalendarDay> = {
  render: () => (
    <div role="grid" aria-label="November 2026">
      <div role="row" style={{ display: "flex" }}>
        <WizCalendarDay
          date="15"
          aria-label="Sunday, 15 Nov, 2026"
          outsideMonth={false}
          disabled
        />
        <WizCalendarDay date="16" aria-label="Monday, 16 Nov, 2026" range="start" focused />
        <WizCalendarDay date="17" aria-label="Tuesday, 17 Nov, 2026" range="middle" />
        <WizCalendarDay date="18" aria-label="Wednesday, 18 Nov, 2026" range="middle" today />
        <WizCalendarDay date="19" aria-label="Thursday, 19 Nov, 2026" range="end" />
        <WizCalendarDay date="20" aria-label="Friday, 20 Nov, 2026" />
        <WizCalendarDay date="21" aria-label="Saturday, 21 Nov, 2026" />
      </div>
    </div>
  ),
};
