import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizCoachmark } from "./WizCoachmark";
import { WizButton } from "../WizButton";

const meta: Meta<typeof WizCoachmark> = {
  title: "Molecules/WizCoachmark",
  component: WizCoachmark,
  args: {
    title: "Browse the prompt library",
    body: "Tap + for 50+ starter questions — edit any before sending.",
    step: 1,
    steps: 3,
    onNext: () => {},
    onDismiss: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof WizCoachmark>;

export const Tip: Story = {};

/** Source label: one caption line saying where a number comes from. */
export const SourceLabel: Story = {
  args: { type: "source", source: "From Reports • Weighted Pipeline • Synced 2h ago" },
};

const TOUR = [
  {
    title: "Browse the prompt library",
    body: "Tap + for 50+ starter questions — edit any before sending.",
  },
  {
    title: "Ask in your own words",
    body: "Type any question about orders, products or customers.",
  },
  { title: "Check the source", body: "Every answer shows where its numbers come from." },
];

/**
 * A three-step tour pointing at a control. Got it moves to the next step, Dismiss (or Escape)
 * ends it. Focus moves to Got it when a step opens and back to the anchor when the tour ends.
 */
export const Tour: Story = {
  render: function Tour() {
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const [step, setStep] = useState(0);
    const [open, setOpen] = useState(true);
    const close = () => setOpen(false);
    return (
      <div style={{ padding: "24px 24px 200px" }}>
        <WizButton
          ref={setAnchor}
          variant="secondary"
          label={open ? "New prompt" : "Restart tour"}
          onClick={() => {
            setStep(0);
            setOpen(true);
          }}
        />
        <WizCoachmark
          anchorEl={anchor}
          open={open}
          placement="bottom-start"
          title={TOUR[step]!.title}
          body={TOUR[step]!.body}
          step={step + 1}
          steps={TOUR.length}
          onNext={() => (step + 1 < TOUR.length ? setStep(step + 1) : close())}
          onDismiss={close}
        />
      </div>
    );
  },
};

/** A source label under the number it explains, which it describes for screen readers. */
export const SourceUnderNumber: Story = {
  render: function SourceUnderNumber() {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    return (
      <div style={{ padding: 24 }}>
        <span ref={setAnchor} tabIndex={0} style={{ font: "600 20px sans-serif" }}>
          Weighted pipeline: $1.24M
        </span>
        <WizCoachmark
          type="source"
          anchorEl={anchor}
          placement="bottom-start"
          disablePortal
          source="From Reports • Weighted Pipeline • Synced 2h ago"
        />
      </div>
    );
  },
};
