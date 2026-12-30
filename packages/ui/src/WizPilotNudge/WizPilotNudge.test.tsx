import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizThemeProvider } from "../theme";
import { WizPilotNudge } from "./WizPilotNudge";

const wrap = (ui: React.ReactElement) => render(<WizThemeProvider>{ui}</WizThemeProvider>);

describe("WizPilotNudge", () => {
  it("is a named region whose prompts are buttons", async () => {
    const ask = vi.fn();
    wrap(
      <WizPilotNudge
        title="Want me to analyse sales for this?"
        body="I can help you find insights for the product."
        prompts={[
          { label: "Who ordered this and how often", onClick: ask },
          { label: "What’s bought with it?" },
        ]}
      />,
    );
    const region = screen.getByRole("region", { name: "WizPilot suggestions" });
    expect(region).toHaveTextContent("Want me to analyse sales for this?");
    await userEvent.click(
      screen.getByRole("button", { name: "Who ordered this and how often" }),
    );
    expect(ask).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole("button")).toHaveLength(2); // no close without onDismiss
  });

  it("never takes focus when it appears", () => {
    const before = document.createElement("button");
    document.body.append(before);
    before.focus();
    wrap(<WizPilotNudge type="friction" title="t" prompts={[{ label: "Describe it" }]} />);
    expect(document.activeElement).toBe(before);
    before.remove();
  });

  it("dismisses with a 24 px button named Dismiss", async () => {
    const onDismiss = vi.fn();
    wrap(
      <WizPilotNudge
        type="friction"
        title="t"
        prompts={[{ label: "Describe it" }]}
        onDismiss={onDismiss}
      />,
    );
    const close = screen.getByRole("button", { name: "Dismiss" });
    expect(close).toHaveStyle({ width: "24px", height: "24px" });
    await userEvent.click(close);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("Query strip has no close control even with onDismiss", () => {
    wrap(
      <WizPilotNudge
        type="query-strip"
        title="WizPilot for Orders"
        prompts={[{ label: "Group by ship" }]}
        onDismiss={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "Dismiss" })).toBeNull();
  });

  it("Suggestions has a Close tab and a prompts menu", async () => {
    const onDismiss = vi.fn();
    const onMenuClick = vi.fn();
    wrap(
      <WizPilotNudge
        type="suggestions"
        title="Want me to analyse sales for this?"
        prompts={[{ label: "Group by ship" }]}
        onDismiss={onDismiss}
        onMenuClick={onMenuClick}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await userEvent.click(screen.getByRole("button", { name: "Prompts" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onMenuClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("region", { name: "WizPilot suggestions" })).toBeInTheDocument();
  });
});
