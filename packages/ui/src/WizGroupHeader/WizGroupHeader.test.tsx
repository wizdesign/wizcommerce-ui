import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizGroupHeader } from "./WizGroupHeader";

describe("WizGroupHeader", () => {
  it("is a heading holding a button whose name includes the count", () => {
    render(
      <WizGroupHeader label="Today" count={3} countLabel="3 activities" controls="rows" />,
    );
    const toggle = screen.getByRole("button", { name: "Today, 3 activities" });
    expect(screen.getByRole("heading", { level: 3 })).toContainElement(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-controls", "rows");
    // The badge is shown, not read twice.
    expect(
      screen.getByText("3", { selector: ".count *" }).closest("[aria-hidden]"),
    ).not.toBeNull();
  });

  it("reads the bare count without a countLabel, and nothing when hidden", () => {
    const { rerender } = render(<WizGroupHeader label="Yesterday" count={12} />);
    expect(screen.getByRole("button", { name: "Yesterday, 12" })).toBeInTheDocument();
    rerender(<WizGroupHeader label="Yesterday" count={12} showCount={false} />);
    expect(screen.getByRole("button", { name: "Yesterday" })).toBeInTheDocument();
    expect(screen.queryByText("12")).toBeNull();
  });

  it("toggles with a click, Enter or Space", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<WizGroupHeader label="Last week" onExpandedChange={onExpandedChange} />);
    const toggle = screen.getByRole("button", { name: "Last week" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(onExpandedChange.mock.calls).toEqual([[false], [true], [false]]);
  });

  it("follows `expanded` when controlled", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <WizGroupHeader label="Today" expanded={false} onExpandedChange={onExpandedChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Today" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("takes a heading level", () => {
    render(<WizGroupHeader label="Today" headingLevel={4} />);
    expect(screen.getByRole("heading", { level: 4, name: "Today" })).toBeInTheDocument();
  });
});
