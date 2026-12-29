import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizInlineNote } from "./WizInlineNote";

const LONG =
  "Ship with the matching brass canopy; the customer approved the finish on the call.";

// jsdom has no layout: make every collapsed note look cut off unless a test says otherwise.
let textWidth = 900;
beforeEach(() => {
  textWidth = 900;
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.tagName === "P" ? textWidth : 0;
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.tagName === "P" ? 400 : 0;
  });
});
afterEach(() => vi.restoreAllMocks());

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

  it("shows More only when the collapsed text is cut off", () => {
    textWidth = 120;
    render(<WizInlineNote>Leave at the back door.</WizInlineNote>);
    expect(screen.queryByRole("button", { name: "Show More" })).toBeNull();
  });

  it("keeps Less while open, even when the text would fit", async () => {
    const user = userEvent.setup();
    render(<WizInlineNote>{LONG}</WizInlineNote>);
    await user.click(screen.getByRole("button", { name: "Show More" }));
    textWidth = 120;
    expect(screen.getByRole("button", { name: "Show Less" })).toBeInTheDocument();
  });

  it("alerts always wrap their full text and ignore expanded", () => {
    render(
      <WizInlineNote type="alert" expanded={false}>
        {LONG}
      </WizInlineNote>,
    );
    const p = screen.getByText(LONG);
    expect(p).toHaveStyle({ whiteSpace: "pre-line" });
    expect(p).not.toHaveStyle({ textOverflow: "ellipsis" });
  });

  it("keeps typed line breaks in open notes, not in collapsed ones", async () => {
    const user = userEvent.setup();
    const text = "Gate code 4411\nRing twice\nLeave by the door";
    render(<WizInlineNote>{text}</WizInlineNote>);
    const p = screen.getByText(/Gate code/);
    expect(p).toHaveStyle({ whiteSpace: "nowrap" });
    await user.click(screen.getByRole("button", { name: "Show More" }));
    expect(p).toHaveStyle({ whiteSpace: "pre-line" });
  });
});
