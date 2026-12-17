import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizMenuItem } from "../WizMenuItem";
import { WizMultiCartButton } from "./WizMultiCartButton";

const carts = ["Hollis Home", "Birch & Co", "Marlow Interiors"];

const meta: Meta<typeof WizMultiCartButton> = {
  title: "Molecules/WizMultiCartButton",
  component: WizMultiCartButton,
  args: { count: 3 },
  argTypes: { children: { control: false } },
  render: (args) => (
    <WizMultiCartButton {...args}>
      {carts.map((name) => (
        <WizMenuItem key={name}>{name}</WizMenuItem>
      ))}
    </WizMultiCartButton>
  ),
};
export default meta;

/** Figma C: the count badge; over 9 it reads 9+. */
export const Playground: StoryObj<typeof WizMultiCartButton> = {};

/** One cart open: hide the badge. */
export const SingleCart: StoryObj<typeof WizMultiCartButton> = { args: { count: undefined } };

/** Figma D: switch cart. Picking a customer makes their cart active and announces it. */
export const SwitchCart: StoryObj<typeof WizMultiCartButton> = {
  render: function SwitchCart() {
    const [active, setActive] = useState(carts[0]);
    return (
      <div style={{ display: "grid", gap: 8, justifyItems: "end", width: 320 }}>
        <WizMultiCartButton count={carts.length} menuProps={{ label: "Carts by customer" }}>
          {(close) =>
            carts.map((name) => (
              <WizMenuItem
                key={name}
                leading="radio"
                checked={name === active}
                onClick={() => {
                  setActive(name);
                  close();
                }}
              >
                {name}
              </WizMenuItem>
            ))
          }
        </WizMultiCartButton>
        <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 12 }}>
          Cart for {active} is active
        </p>
      </div>
    );
  },
};
