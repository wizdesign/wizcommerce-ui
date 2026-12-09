import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizWaveform } from "./WizWaveform";
import { choose } from "../_story/controls";

const meta: Meta<typeof WizWaveform> = {
  title: "Atoms/WizWaveform",
  component: WizWaveform,
  argTypes: {
    levels: choose({
      Speech: [0.1, 0.4, 0.2, 0.8, 0.5, 0.3, 0.9, 0.6, 0.2, 0.4],
      Quiet: [0.05, 0.1, 0.05, 0.15, 0.1, 0.05, 0.1],
      Loud: [0.8, 1, 0.9, 1, 0.7, 1, 0.95, 0.85],
      Silence: [],
    }),
  },

  args: { state: "live", levels: "Speech" as unknown as number[] },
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
  // Random levels on a timer never render the same twice, so pnpm compare-stories skips it.
  tags: ["skip-visual"],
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
