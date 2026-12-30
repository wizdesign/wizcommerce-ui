import { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizCoachmark } from "./WizCoachmark";

const flush = () => act(() => new Promise((r) => requestAnimationFrame(() => r(null))));

describe("WizCoachmark", () => {
  it("is a non-modal dialog named by its title, with the step read in words", () => {
    render(
      <WizCoachmark
        title="Browse the prompt library"
        body="Tap + for starter questions."
        step={1}
        steps={3}
        onNext={() => {}}
        onDismiss={() => {}}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Browse the prompt library" });
    expect(dialog).not.toHaveAttribute("aria-modal");
    expect(dialog).toHaveTextContent("Step 1 of 3");
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Got it" })).toBeInTheDocument();
  });

  it("calls onNext from Got it and onDismiss from Dismiss and Escape", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    const onDismiss = vi.fn();
    render(<WizCoachmark title="Try it" onNext={onNext} onDismiss={onDismiss} />);
    await user.click(screen.getByRole("button", { name: "Got it" }));
    expect(onNext).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await user.keyboard("{Escape}");
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it("moves focus to Got it when it opens by its anchor and back to the anchor when it closes", async () => {
    const user = userEvent.setup();
    function Tour() {
      const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
      const [open, setOpen] = useState(true);
      return (
        <>
          <button ref={setAnchor}>New prompt</button>
          <WizCoachmark
            anchorEl={anchor}
            open={open}
            title="Try it"
            onNext={() => setOpen(false)}
            onDismiss={() => setOpen(false)}
          />
        </>
      );
    }
    render(<Tour />);
    await flush();
    expect(screen.getByRole("button", { name: "Got it" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "New prompt" })).toHaveFocus();
  });

  it("doesn't trap focus: Tab can leave the tip", async () => {
    const user = userEvent.setup();
    render(
      <>
        <WizCoachmark title="Try it" onNext={() => {}} onDismiss={() => {}} />
        <button>Next control</button>
      </>,
    );
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Next control" })).toHaveFocus();
  });

  it("is plain text as a source label, describing the number it explains", () => {
    function Source({ open }: { open: boolean }) {
      const [anchor, setAnchor] = useState<HTMLElement | null>(null);
      return (
        <>
          <span ref={setAnchor} tabIndex={0}>
            $1.24M
          </span>
          <WizCoachmark
            type="source"
            anchorEl={anchor}
            open={open}
            disablePortal
            source="From Reports • Synced 2h ago"
          />
        </>
      );
    }
    const { rerender } = render(<Source open />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("$1.24M")).toHaveAccessibleDescription(
      "From Reports • Synced 2h ago",
    );
    rerender(<Source open={false} />);
    expect(screen.getByText("$1.24M")).not.toHaveAttribute("aria-describedby");
  });
});
