import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizVariantBar } from "./WizVariantBar";

const meta: Meta<typeof WizVariantBar> = {
  title: "Molecules/WizVariantBar",
  component: WizVariantBar,
  args: {
    count: "0/3 variants added",
    layout: "web",
    status: "in-progress",
    showLink: true,
    onAddVariants: () => {},
  },
  argTypes: {
    layout: { control: "inline-radio", options: ["web", "mobile"] },
    status: { control: "inline-radio", options: ["in-progress", "complete"] },
  },
  decorators: [(Story) => <div style={{ width: 560 }}>{Story()}</div>],
};
export default meta;

type Story = StoryObj<typeof WizVariantBar>;

export const Playground: Story = {};

/** Mobile: a compact pill; the whole bar is the button. */
/** Mobile fills its container, as across WizBottomNav (402 px in Figma). */
export const Mobile: Story = {
  args: { layout: "mobile" },
  decorators: [(Story) => <div style={{ width: 402 }}>{Story()}</div>],
};

/** Mobile with Show link off: plain text, no chevron, no control. */
export const MobileNoLink: Story = {
  args: { layout: "mobile", showLink: false },
  decorators: [(Story) => <div style={{ width: 402 }}>{Story()}</div>],
};

/** Complete: a check and "All variants added", no link. Show briefly, then remove the bar. */
export const Complete: Story = { args: { status: "complete" } };

/** Show link off: the variant table is already on screen. */
export const WithoutLink: Story = { args: { showLink: false, count: "1/3 variants added" } };

/** As a link to the variant page. */
export const AsLink: Story = { args: { href: "#variants", onAddVariants: undefined } };

/** Live count: each saved variant moves the count; at 3/3 it confirms, then the bar goes. */
export const LiveCount: Story = {
  render: function LiveCount(args) {
    const [saved, setSaved] = useState(0);
    const [gone, setGone] = useState(false);
    useEffect(() => {
      if (saved < 3) return;
      const t = setTimeout(() => setGone(true), 2000);
      return () => clearTimeout(t);
    }, [saved]);
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <button
          type="button"
          onClick={() => {
            setGone(false);
            setSaved((n) => (n >= 3 ? 0 : n + 1));
          }}
        >
          {saved >= 3 ? "Start again" : "Save a variant"}
        </button>
        {gone ? null : (
          <WizVariantBar
            {...args}
            count={`${saved}/3 variants added`}
            status={saved >= 3 ? "complete" : "in-progress"}
          />
        )}
      </div>
    );
  },
};
