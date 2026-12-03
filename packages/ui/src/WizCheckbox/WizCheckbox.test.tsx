import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizCheckbox } from "./WizCheckbox";

describe("WizCheckbox", () => {
  it("is a native checkbox named by its label; Space toggles it", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<WizCheckbox label="In stock only" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "In stock only" });
    await user.tab();
    expect(box).toHaveFocus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
  it("reports indeterminate and error", () => {
    render(<WizCheckbox label="All" indeterminate error />);
    const box = screen.getByRole("checkbox", { name: "All" }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box).toHaveAttribute("aria-invalid", "true");
  });
});
