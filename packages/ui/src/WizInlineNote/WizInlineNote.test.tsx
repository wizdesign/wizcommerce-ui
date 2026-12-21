import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizInlineNote } from "./WizInlineNote";

const LONG =
  "Ship with the matching brass canopy; the customer approved the finish on the call.";

describe("WizInlineNote", () => {
  it("keeps the whole note in the DOM when collapsed", () => {
    render(<WizInlineNote>{LONG}</WizInlineNote>);
    expect(screen.getByText(LONG)).toBeInTheDocument();
  });

  it("More is a button with aria-expanded that toggles the note", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<WizInlineNote onExpandedChange={onExpandedChange}>{LONG}</WizInlineNote>);
    const more = screen.getByRole("button", { name: "Show More" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    const less = screen.getByRole("button", { name: "Show Less" });
    expect(less).toHaveAttribute("aria-expanded", "true");
    expect(less).toHaveTextContent("Less");
  });

  it("follows a controlled expanded prop", async () => {
    const user = userEvent.setup();
    render(
      <WizInlineNote expanded={false} onExpandedChange={() => {}}>
        {LONG}
      </WizInlineNote>,
    );
    await user.click(screen.getByRole("button", { name: "Show More" }));
    expect(screen.getByRole("button", { name: "Show More" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("hides More when showMore is off, and shows delete only when onDelete is given", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const { rerender } = render(<WizInlineNote showMore={false}>Short</WizInlineNote>);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    rerender(<WizInlineNote onDelete={onDelete}>Short</WizInlineNote>);
    await user.click(screen.getByRole("button", { name: "Delete note" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it("alerts are a status with no actions", () => {
    render(
      <WizInlineNote type="alert" onDelete={() => {}}>
        Price list changed.
      </WizInlineNote>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Price list changed.");
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
