import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizNavIconButton } from "./WizNavIconButton";
import { iconChoice, pick } from "../_story/controls";
import { CartIcon, HeartIcon, SearchIcon } from "@wiz-design/icons";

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
