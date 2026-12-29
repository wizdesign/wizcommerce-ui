import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizNavIconButton } from "./WizNavIconButton";
import { iconChoice, pick } from "../_story/controls";
import { CartIcon, HeartIcon, SearchIcon } from "@wizdesign/icons";

const meta: Meta<typeof WizNavIconButton> = {
  title: "Atoms/WizNavIconButton",
  component: WizNavIconButton,
  argTypes: {
    icon: iconChoice,
    "aria-label": pick(["Wishlist", "Search", "Cart", "Notifications"]),
  },
  args: { icon: HeartIcon, "aria-label": "Wishlist", size: "md", active: false },
};
export default meta;

export const Playground: StoryObj<typeof WizNavIconButton> = {};

export const Toolbar: StoryObj<typeof WizNavIconButton> = {
  render: () => (
    <nav aria-label="Shop tools" style={{ display: "flex", gap: 8 }}>
      <WizNavIconButton icon={SearchIcon} aria-label="Search" />
      <WizNavIconButton icon={HeartIcon} aria-label="Wishlist" active />
      <WizNavIconButton icon={CartIcon} aria-label="Cart" />
    </nav>
  ),
};

/** Figma Size: xs 24 px (16 px icon), sm 32 px and md 40 px (24 px icons). */
export const Sizes: StoryObj<typeof WizNavIconButton> = {
  render: () => (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <WizNavIconButton icon={HeartIcon} aria-label="Wishlist, extra small" size="xs" />
      <WizNavIconButton icon={HeartIcon} aria-label="Wishlist, small" size="sm" />
      <WizNavIconButton icon={HeartIcon} aria-label="Wishlist, medium" size="md" />
    </div>
  ),
};
