import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizStepperDot } from "./WizStepperDot";

const meta: Meta<typeof WizStepperDot> = {
  title: "Atoms/WizStepperDot",
  component: WizStepperDot,
  args: { state: "active", color: "success" },
};
export default meta;

export const Playground: StoryObj<typeof WizStepperDot> = {};

/** How a stepper uses it: an ordered list, the current step marked, the state in words. */
export const InAStepper: StoryObj<typeof WizStepperDot> = {
  render: (args) => (
    <ol
      aria-label="Deal stage"
      style={{ display: "flex", gap: 24, listStyle: "none", padding: 0 }}
    >
      {(["Qualified", "Proposal", "Negotiation"] as const).map((label, i) => (
        <li
          key={label}
          aria-current={i === 1 ? "step" : undefined}
          style={{ display: "flex", gap: 8, alignItems: "center" }}
        >
          <WizStepperDot
            color={args.color}
            state={i === 0 ? "completed" : i === 1 ? "active" : "upcoming"}
          />
          {label}
          {i === 0 ? (
            <span
              style={{
                position: "absolute",
                width: 1,
                height: 1,
                overflow: "hidden",
                clip: "rect(0 0 0 0)",
              }}
            >
              , completed
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  ),
};
