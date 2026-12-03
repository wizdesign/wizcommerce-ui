import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizCategoryPill } from "./WizCategoryPill";

describe("WizCategoryPill", () => {
  it("toggles with aria-pressed by default", () => {
    render(<WizCategoryPill label="Pendants" selected />);
    expect(screen.getByRole("button", { name: "Pendants" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
  it("is a radio with aria-checked inside a radiogroup", () => {
    render(
      <div role="radiogroup" aria-label="Category">
        <WizCategoryPill label="Pendants" role="radio" selected />
      </div>,
    );
    expect(screen.getByRole("radio", { name: "Pendants" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
  it("has its own remove button, not nested in the pill's button", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<WizCategoryPill label="Brass" onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: "Remove Brass" }));
    expect(onRemove).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Brass" }).querySelector("button")).toBeNull();
  });
});
