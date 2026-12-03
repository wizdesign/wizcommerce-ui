import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { WizWaveform } from "./WizWaveform";

const meta: Meta<typeof WizWaveform> = {
  title: "Atoms/WizWaveform",
  component: WizWaveform,
  argTypes: { levels: { control: "object" } },
  args: { state: "live", levels: [0.1, 0.4, 0.2, 0.8, 0.5, 0.3, 0.9, 0.6, 0.2, 0.4] },
  render: (args) => (
    <div style={{ width: 320 }}>
      <WizWaveform {...args} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizWaveform> = {};

/** A new level every 100 ms, as while recording. */
export const Recording: StoryObj<typeof WizWaveform> = {
  render: function Recording(args) {
    const [levels, setLevels] = useState<number[]>([]);
    useEffect(() => {
      const t = setInterval(() => setLevels((l) => [...l.slice(-120), Math.random()]), 100);
      return () => clearInterval(t);
    }, []);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, width: 360 }}>
        <span role="status">Recording…</span>
        <WizWaveform {...args} levels={levels} />
      </div>
    );
  },
};
