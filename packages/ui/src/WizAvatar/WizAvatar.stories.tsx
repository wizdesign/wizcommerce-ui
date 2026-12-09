import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizAvatar } from "./WizAvatar";
import { choose } from "../_story/controls";

const meta: Meta<typeof WizAvatar> = {
  title: "Atoms/WizAvatar",
  component: WizAvatar,
  argTypes: {
    name: choose({
      "Tanya Thomas": "Tanya Thomas",
      "Priya Sharma": "Priya Sharma",
      "Marco Ruiz": "Marco Ruiz",
      "(no name)": undefined,
    }),
    initials: choose({ "(from the name)": undefined, TT: "TT", PS: "PS", M: "M" }),
    src: choose({
      "(no photo)": undefined,
      "Sample photo": "/figma-assets/avatar.png",
      "Broken link (falls back)": "/missing-photo.png",
    }),
  },
  args: { name: "Tanya Thomas", size: "md" },
};
export default meta;

export const Playground: StoryObj<typeof WizAvatar> = {};
export const Photo: StoryObj<typeof WizAvatar> = { args: { src: "Sample photo" } };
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
