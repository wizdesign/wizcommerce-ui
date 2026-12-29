import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizButton } from "../WizButton";
import { WizToast } from "./WizToast";

const noop = () => {};

const meta: Meta<typeof WizToast> = {
  title: "Molecules/WizToast",
  component: WizToast,
  args: {
    type: "error",
    platform: "web",
    message: "Couldn't save the order.",
    action: { label: "Retry", onClick: noop },
    onClose: noop,
    autoHideDuration: null,
  },
};
export default meta;

type Story = StoryObj<typeof WizToast>;

export const Playground: Story = {};

/** Error: role="alert", Retry by default. */
export const Error: Story = {};

/** Success: role="status", Undo by default. */
export const Success: Story = {
  args: {
    type: "success",
    message: "Order deleted.",
    action: { label: "Undo", onClick: noop },
  },
};

/** Message only, no action or close: it hides by itself after 6 s. */
export const MessageOnly: Story = {
  args: {
    type: "success",
    message: "Copied to clipboard.",
    action: undefined,
    dismissible: false,
  },
};

/** A long message wraps at 400 px on web. */
export const LongMessage: Story = {
  args: {
    message:
      "Couldn't sync 3 orders with your ERP. Check the connection in Settings, then try again.",
  },
};

/** Mobile: fills the width (343 px on a 375 px screen); the action sits below. */
export const Mobile: Story = {
  args: { platform: "mobile" },
  render: (args) => (
    <div style={{ width: 343 }}>
      <WizToast {...args} />
    </div>
  ),
};

function LiveDemo() {
  const [toast, setToast] = useState<{ id: number; type: "error" | "success" } | null>(null);
  const show = (type: "error" | "success") => setToast({ id: Date.now(), type });
  return (
    <div style={{ minHeight: 200 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <WizButton label="Save fails" variant="secondary" onClick={() => show("error")} />
        <WizButton label="Delete order" variant="secondary" onClick={() => show("success")} />
      </div>
      <div
        style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)" }}
      >
        {toast ? (
          <WizToast
            key={toast.id}
            type={toast.type}
            message={toast.type === "error" ? "Couldn't save the order." : "Order deleted."}
            action={{
              label: toast.type === "error" ? "Retry" : "Undo",
              onClick: () => setToast(null),
            }}
            onClose={() => setToast(null)}
          />
        ) : null}
      </div>
    </div>
  );
}

/** Live: each click replaces the toast, which hides after 6 s (10 s with an action). */
export const Live: Story = {
  render: () => <LiveDemo />,
};
