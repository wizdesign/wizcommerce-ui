import type { Meta, StoryObj } from "@storybook/react-vite";
import { useTheme } from "@mui/material/styles";
import { color } from "../theme";
import { iconNames } from "@wizdesign/icons";
import { WizButton } from "./WizButton";
import { choose, pick } from "../_story/controls";

const meta: Meta<typeof WizButton> = {
  title: "Atoms/WizButton",
  component: WizButton,
  argTypes: {
    label: pick(["Place order", "Save draft", "Cancel", "Delete order", "Button"]),
    iconLeft: choose({
      "(none)": undefined,
      ...Object.fromEntries(iconNames.map((n) => [n, n])),
    }),
    iconRight: choose({
      "(none)": undefined,
      ...Object.fromEntries(iconNames.map((n) => [n, n])),
    }),
  },
  args: { label: "Place order", variant: "primary", size: "md", surface: "default" },
};
export default meta;

export const Playground: StoryObj<typeof WizButton> = {};

/** A form footer: one primary action, a secondary alternative, a tertiary escape. */
export const Actions: StoryObj<typeof WizButton> = {
  render: () => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <WizButton variant="tertiary" size="md" label="Cancel" />
      <WizButton variant="secondary" size="md" label="Save draft" />
      <WizButton size="md" label="Place order" iconRight="chevron-right" />
      <WizButton
        variant="secondary"
        size="md"
        iconOnly
        iconLeft="more-actions"
        aria-label="More actions"
      />
    </div>
  ),
};

export const Loading: StoryObj<typeof WizButton> = {
  args: { loading: true, label: "Placing order" },
};

/** Inverse buttons sit on dark surfaces such as toasts and coachmarks. */
export const OnDarkSurface: StoryObj<typeof WizButton> = {
  render: function OnDarkSurface() {
    const theme = useTheme();
    return (
      <div
        style={{
          display: "flex",
          gap: 12,
          padding: 16,
          background: color(theme, "background/bold"),
        }}
      >
        <WizButton surface="inverse" size="md" label="View order" />
        <WizButton surface="inverse" variant="secondary" size="md" label="Dismiss" />
        <WizButton surface="inverse" variant="tertiary" size="md" label="Undo" />
      </div>
    );
  },
};

/** Every WizPilot entry point: Ask, Summarize, the text button and the icon-only square. */
export const WizPilot: StoryObj<typeof WizButton> = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <WizButton variant="wizpilot-ask" size="md" />
        <WizButton variant="wizpilot-summarize" size="md" />
        <WizButton variant="wizpilot" size="md" label="Draft reply" />
      </div>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <WizButton
            variant="wizpilot"
            size={size}
            iconOnly
            iconLeft="plus"
            aria-label="Add with WizPilot"
          />
          <WizButton
            variant="wizpilot"
            size={size}
            iconOnly
            iconLeft="plus"
            aria-label="Add with WizPilot"
            disabled
          />
          <WizButton
            variant="wizpilot"
            size={size}
            iconOnly
            iconLeft="plus"
            aria-label="Add with WizPilot"
            loading
          />
        </div>
      ))}
    </div>
  ),
};
