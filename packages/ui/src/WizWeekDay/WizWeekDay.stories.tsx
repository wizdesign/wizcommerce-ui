import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizWeekDay } from "./WizWeekDay";
import { days, hidden, pick } from "../_story/controls";

const meta: Meta<typeof WizWeekDay> = {
  title: "Atoms/WizWeekDay",
  component: WizWeekDay,
  argTypes: {
    weekday: pick(["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]),
    date: pick(days),
    "aria-label": hidden,
  },
  args: {
    weekday: "SUN",
    date: "26",
    "aria-label": "Sunday, 26 November",
    selected: false,
    today: false,
  },
  render: (args) => (
    <div role="listbox" aria-label="Delivery day">
      <WizWeekDay {...args} aria-label={`${args.weekday} ${args.date} November`} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizWeekDay> = {};

/** A week: the listbox the WeekStrip molecule will manage (arrow keys come with it). */
export const Week: StoryObj<typeof WizWeekDay> = {
  render: function Week() {
    const days = [
      ["SUN", "23"],
      ["MON", "24"],
      ["TUE", "25"],
      ["WED", "26"],
      ["THU", "27"],
      ["FRI", "28"],
      ["SAT", "29"],
    ];
    const [sel, setSel] = useState("26");
    return (
      <div role="listbox" aria-label="Delivery day" style={{ display: "flex", gap: 4 }}>
        {days.map(([w, d]) => (
          <WizWeekDay
            key={d}
            weekday={w!}
            date={d!}
            aria-label={`${w} ${d} November`}
            selected={sel === d}
            today={d === "25"}
            disabled={w === "SUN"}
            onClick={() => setSel(d!)}
          />
        ))}
      </div>
    );
  },
};
