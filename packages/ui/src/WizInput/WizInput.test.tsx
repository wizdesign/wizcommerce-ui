import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchIcon } from "@wizdesign/icons/SearchIcon";
import { WizInput } from "./WizInput";

describe("WizInput", () => {
  it("is a text box named by its label; clicking the label focuses it", async () => {
    const user = userEvent.setup();
    render(<WizInput label="Company" />);
    const box = screen.getByRole("textbox", { name: "Company" });
    await user.click(screen.getByText("Company"));
    expect(box).toHaveFocus();
  });

  it("keeps a real label with Inline placement, outlined and filled", () => {
    render(
      <>
        <WizInput label="City" labelPlacement="inline" />
        <WizInput label="ZIP code" labelPlacement="inline" variant="filled" />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "City" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "ZIP code" })).toBeInTheDocument();
  });

  it("never uses the placeholder as the name", () => {
    render(<WizInput aria-label="Search products" placeholder="Search" />);
    expect(screen.getByRole("textbox", { name: "Search products" })).toBeInTheDocument();
  });

  it("links the helper text, after any aria-describedby already given", () => {
    render(<WizInput label="ZIP code" helperText="Use 5 digits" aria-describedby="note" />);
    const box = screen.getByRole("textbox", { name: "ZIP code" });
    expect(box).toHaveAccessibleDescription("Use 5 digits");
    expect(box.getAttribute("aria-describedby")).toMatch(/^note \S+-helper$/);
  });

  it("marks errors with aria-invalid and reads the message", () => {
    render(<WizInput label="ZIP code" error required helperText="Enter a 5-digit ZIP code" />);
    const box = screen.getByRole("textbox", { name: "ZIP code" });
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toBeRequired();
    expect(box).toHaveAccessibleDescription("Enter a 5-digit ZIP code");
  });

  it("disabled leaves the tab order; read only stays focusable and keeps its value", async () => {
    const user = userEvent.setup();
    render(
      <>
        <WizInput label="Off" disabled defaultValue="a" />
        <WizInput label="Account" readOnly defaultValue="ACC-20931" />
      </>,
    );
    await user.tab();
    const account = screen.getByRole("textbox", { name: "Account" });
    expect(account).toHaveFocus();
    await user.keyboard("x");
    expect(account).toHaveValue("ACC-20931");
    expect(screen.getByRole("textbox", { name: "Off" })).toBeDisabled();
  });

  it("reports typed values and focuses the input when the icon is clicked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <WizInput label="Search" iconLeft={SearchIcon} onValueChange={onValueChange} />,
    );
    await user.click(container.querySelector("svg")!);
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    await user.keyboard("lamp");
    expect(onValueChange).toHaveBeenLastCalledWith("lamp");
  });

  it("forwards the ref to the input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<WizInput label="Name" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });
});
