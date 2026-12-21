import type { Meta, StoryObj } from "@storybook/react-vite";
import { useTheme } from "@mui/material/styles";
import { color } from "../theme";
import { WizButton } from "./WizButton";
import { iconChoice, pick } from "../_story/controls";
import { ChevronRightIcon, LayoutGridIcon, PlusIcon } from "@wizdesign/icons";

const meta: Meta<typeof WizButton> = {
  title: "Atoms/WizButton",
  component: WizButton,
  argTypes: {
    label: pick(["Place order", "Save draft", "Cancel", "Delete order", "Button"]),
    iconLeft: iconChoice,
    iconRight: iconChoice,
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
      <WizButton size="md" label="Place order" iconRight={ChevronRightIcon} />
      <WizButton
        variant="secondary"
        size="md"
        iconOnly
        iconLeft={LayoutGridIcon}
        aria-label="More actions"
      />
    </div>
  ),
};

/**
 * Tertiary Neutral is the grey text button, for actions that shouldn't draw the eye, such as a
 * filter's Clear next to its brand-coloured Apply.
 */
export const TertiaryNeutral: StoryObj<typeof WizButton> = {
  render: () => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <WizButton variant="tertiary-neutral" size="md" label="Clear" />
      <WizButton variant="tertiary" size="md" label="Apply" />
      <WizButton
        variant="tertiary-neutral"
        size="md"
        iconOnly
        iconLeft={PlusIcon}
        aria-label="Add filter"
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
            iconLeft={PlusIcon}
            aria-label="Add with WizPilot"
          />
          <WizButton
            variant="wizpilot"
            size={size}
            iconOnly
            iconLeft={PlusIcon}
            aria-label="Add with WizPilot"
            disabled
          />
          <WizButton
            variant="wizpilot"
            size={size}
            iconOnly
            iconLeft={PlusIcon}
            aria-label="Add with WizPilot"
            loading
          />
        </div>
      ))}
    </div>
  ),
};
