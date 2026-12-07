import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizRadio } from "./WizRadio";
import { hidden, pick } from "../_story/controls";

const meta: Meta<typeof WizRadio> = {
  title: "Atoms/WizRadio",
  component: WizRadio,
  argTypes: {
    label: pick([
      "Ship to billing address",
      "Standard (5–7 days)",
      "Express (2 days)",
      "Label",
    ]),
    name: hidden,
  },

  args: { label: "Ship to billing address", name: "demo" },
};
export default meta;

export const Playground: StoryObj<typeof WizRadio> = {};

/** A group: same name, a fieldset and legend. Arrow keys move the choice. */
export const Group: StoryObj<typeof WizRadio> = {
  render: () => (
    <fieldset style={{ border: 0, padding: 0, display: "grid", gap: 4 }}>
      <legend>Delivery</legend>
      <WizRadio name="delivery" value="standard" label="Standard (5–7 days)" defaultChecked />
      <WizRadio name="delivery" value="express" label="Express (2 days)" />
      <WizRadio name="delivery" value="pickup" label="Pick up in showroom" disabled />
    </fieldset>
  ),
};
