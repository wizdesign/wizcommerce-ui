import type { Meta, StoryObj } from "@storybook/react";
import { WizAvatar } from "./WizAvatar";

const meta: Meta<typeof WizAvatar> = {
  title: "Atoms/WizAvatar",
  component: WizAvatar,
  args: { name: "Tanya Thomas", size: "md" },
};
export default meta;

export const Playground: StoryObj<typeof WizAvatar> = {};
export const Photo: StoryObj<typeof WizAvatar> = { args: { src: "/figma-assets/avatar.png" } };
export const NoName: StoryObj<typeof WizAvatar> = {
  name: "No name or photo",
  args: { name: undefined },
};

/** Next to the written name: decorative, so the name is read once. */
export const WithName: StoryObj<typeof WizAvatar> = {
  render: (args) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <WizAvatar {...args} decorative />
      <span>
        {args.name}
        <br />
        <small>Decision maker</small>
      </span>
    </span>
  ),
};
