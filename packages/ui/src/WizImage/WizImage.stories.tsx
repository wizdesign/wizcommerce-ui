import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizImage } from "./WizImage";
import { choose } from "../_story/controls";
import { figmaStory } from "../_story/figma";
import mapping from "./WizImage.figma";

const PHOTO = "/figma-assets/wiz-image-photo.jpg";
const LOGO = "/figma-assets/wiz-image-sample-logo.png";

const meta: Meta<typeof WizImage> = {
  title: "Atoms/WizImage",
  component: WizImage,
  argTypes: {
    src: choose({
      "Sample photo": PHOTO,
      "Sample logo": LOGO,
      "(no image)": undefined,
      "Broken link (shows the empty state)": "/missing-photo.jpg",
    }),
  },
  args: { src: "Sample photo", alt: "Pendant lamp", type: "row" },
};
export default meta;

export const Playground: StoryObj<typeof WizImage> = {};

/** Every Type, smallest to largest. */
export const Types: StoryObj<typeof WizImage> = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
      {(["thumbnail", "row", "category-card", "card", "wizpilot-card", "main"] as const).map(
        (t) => (
          <WizImage key={t} {...args} type={t} />
        ),
      )}
    </div>
  ),
};

/** Logos fit inside the frame instead of being cropped. */
export const Logo: StoryObj<typeof WizImage> = {
  args: { src: "Sample logo", alt: "Brand name", fit: "contain", type: "card" },
};

/** No image, or one that failed to load. Figma Empty, Type=Row. */
export const Empty: StoryObj = {
  ...figmaStory(
    mapping,
    { Type: "Row", Product: "Lighting-1", Empty: true, Border: false },
    { w: 88, h: 88 },
  ),
  name: "Empty",
};

/** A hairline edge for light photos on a white page. Figma Border, Type=Row. */
export const Border: StoryObj = {
  ...figmaStory(
    mapping,
    { Type: "Row", Product: "Lighting-1", Empty: false, Border: true },
    { w: 88, h: 88 },
  ),
  name: "Border",
};

/** A link that doesn't load falls back to the empty state. */
export const BrokenLink: StoryObj<typeof WizImage> = {
  args: { src: "Broken link (shows the empty state)" },
};

/** Next to the product name: `alt=""`, so the name is read once. */
export const InARow: StoryObj<typeof WizImage> = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <WizImage {...args} alt="" type="thumbnail" />
      <span>Matte pendant lamp</span>
    </div>
  ),
};
