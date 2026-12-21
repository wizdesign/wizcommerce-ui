import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizWeekStrip } from "./WizWeekStrip";

const TODAY = new Date(2026, 6, 29);
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const meta: Meta<typeof WizWeekStrip> = {
  title: "Molecules/WizWeekStrip",
  component: WizWeekStrip,
  args: { weekStart: new Date(2026, 6, 26), today: TODAY, pager: false },
  argTypes: { weekStart: { control: "date" }, selected: { control: false } },
  render: function Render(args) {
    const [selected, setSelected] = useState<Date>(TODAY);
    return <WizWeekStrip {...args} selected={selected} onSelect={setSelected} />;
  },
};
export default meta;

type Story = StoryObj<typeof WizWeekStrip>;

export const Playground: Story = {
  decorators: [(S) => <div style={{ width: 388 }}>{S()}</div>],
};

/** Show pager: previous / next-week buttons page the strip; the selection stays put. */
export const WithPager: Story = {
  render: function WithPager(args) {
    const [start, setStart] = useState(new Date(2026, 6, 26));
    const [selected, setSelected] = useState<Date>(TODAY);
    return (
      <div style={{ width: 444 }}>
        <WizWeekStrip
          {...args}
          pager
          weekStart={start}
          selected={selected}
          onSelect={setSelected}
          onPreviousWeek={() => setStart(addDays(start, -7))}
          onNextWeek={() => setStart(addDays(start, 7))}
        />
      </div>
    );
  },
};

/** Today outlined while another day is selected. */
export const TodayNotSelected: Story = {
  render: (args) => (
    <div style={{ width: 388 }}>
      <WizWeekStrip {...args} selected={new Date(2026, 6, 31)} />
    </div>
  ),
};

/** Days that can't be picked (Sundays here) are disabled and skipped by the arrow keys. */
export const DisabledDays: Story = {
  args: { isDayDisabled: (d: Date) => d.getDay() === 0 },
  decorators: [(S) => <div style={{ width: 388 }}>{S()}</div>],
};

/** Stretched to the content column: the cells grow equally. */
export const Stretched: Story = {
  decorators: [(S) => <div style={{ width: 640 }}>{S()}</div>],
};

/** With an agenda that follows the selection, announced politely. */
export const WithAgenda: Story = {
  render: function WithAgenda(args) {
    const [selected, setSelected] = useState<Date>(TODAY);
    const day = selected.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    return (
      <div style={{ width: 388, fontFamily: "inherit" }}>
        <WizWeekStrip {...args} selected={selected} onSelect={setSelected} />
        <p aria-live="polite" style={{ margin: "12px 0 0" }}>
          {selected.getDay() % 2 ? "2 visits" : "No visits"} planned for {day}
        </p>
      </div>
    );
  },
};
