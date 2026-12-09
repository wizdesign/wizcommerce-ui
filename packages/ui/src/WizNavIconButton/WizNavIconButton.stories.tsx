import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizNavIconButton } from "./WizNavIconButton";
import { pick } from "../_story/controls";

const meta: Meta<typeof WizNavIconButton> = {
  title: "Atoms/WizNavIconButton",
  component: WizNavIconButton,
  argTypes: { "aria-label": pick(["Wishlist", "Search", "Cart", "Notifications"]) },
  args: { icon: "heart", "aria-label": "Wishlist", size: "md", active: false },
};
export default meta;

export const Playground: StoryObj<typeof WizNavIconButton> = {};

export const Toolbar: StoryObj<typeof WizNavIconButton> = {
  render: () => (
    <nav aria-label="Shop tools" style={{ display: "flex", gap: 8 }}>
      <WizNavIconButton icon="search" aria-label="Search" />
      <WizNavIconButton icon="heart" aria-label="Wishlist" active />
      <WizNavIconButton icon="cart" aria-label="Cart" />
    </nav>
  ),
};
