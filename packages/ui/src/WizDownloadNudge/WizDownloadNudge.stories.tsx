import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizDownloadNudge } from "./WizDownloadNudge";
import type { WizDownloadNudgeState } from "./WizDownloadNudge.types";
import { WizButton } from "../WizButton";

const meta: Meta<typeof WizDownloadNudge> = {
  title: "Molecules/WizDownloadNudge",
  component: WizDownloadNudge,
  args: {
    state: "downloading",
    fileName: "Deals_Export.xlsx",
    progress: 58,
    onAction: () => {},
    onClose: () => {},
    autoHideDuration: null,
  },
};
export default meta;

type Story = StoryObj<typeof WizDownloadNudge>;

export const Downloading: Story = {};
export const Success: Story = { args: { state: "success" } };
export const Error: Story = { args: { state: "error" } };

/** Long names wrap; keep the extension visible. */
export const LongFileName: Story = {
  args: { state: "success", fileName: "Q3_Forecast_Wholesale_Accounts_by_Region_v2.xlsx" },
};

/** Action only: no close button. */
export const ActionOnly: Story = { args: { state: "success", onClose: undefined } };

/**
 * One export from start to finish, bottom-right 24 px from the edges. The same nudge changes
 * from Downloading to Success (which hides after 8 s unless hovered or focused) or Error (which
 * stays until dismissed).
 */
export const Live: Story = {
  parameters: { layout: "fullscreen" },
  render: function Live() {
    const [state, setState] = useState<WizDownloadNudgeState | null>(null);
    const [progress, setProgress] = useState(0);
    const [fail, setFail] = useState(false);
    useEffect(() => {
      if (state !== "downloading") return;
      if (progress >= 100) {
        setState("success");
        return;
      }
      if (fail && progress >= 60) {
        setState("error");
        return;
      }
      const t = setTimeout(() => setProgress((p) => Math.min(100, p + 10)), 250);
      return () => clearTimeout(t);
    }, [state, progress, fail]);
    const start = (failing: boolean) => {
      setFail(failing);
      setProgress(0);
      setState("downloading");
    };
    return (
      <div style={{ minHeight: 420, padding: 24, display: "flex", gap: 12 }}>
        <WizButton variant="secondary" label="Export deals" onClick={() => start(false)} />
        <WizButton variant="secondary" label="Export (fails)" onClick={() => start(true)} />
        {state ? (
          <WizDownloadNudge
            style={{ position: "fixed", right: 24, bottom: 24 }}
            state={state}
            fileName="Deals_Export.xlsx"
            progress={progress}
            onAction={() => (state === "error" ? start(false) : undefined)}
            onClose={() => setState(null)}
          />
        ) : null}
      </div>
    );
  },
};
