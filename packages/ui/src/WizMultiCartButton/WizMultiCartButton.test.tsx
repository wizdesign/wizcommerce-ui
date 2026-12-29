import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizMenuItem } from "../WizMenuItem";
import { WizMultiCartButton } from "./WizMultiCartButton";

describe("WizMultiCartButton", () => {
  it("is two buttons: open the cart (with the count in its name) and switch cart", async () => {
    const user = userEvent.setup();
    const onOpenCart = vi.fn();
    render(
      <WizMultiCartButton count={3} onOpenCart={onOpenCart}>
        <WizMenuItem>Hollis &amp; Co.</WizMenuItem>
      </WizMultiCartButton>,
    );
    await user.click(screen.getByRole("button", { name: "Open cart, 3 carts open" }));
    expect(onOpenCart).toHaveBeenCalledTimes(1);
    const sw = screen.getByRole("button", { name: "Switch cart" });
    expect(sw).toHaveAttribute("aria-haspopup", "menu");
    expect(sw).toHaveAttribute("aria-expanded", "false");
  });

  it("is a plain chevron button without rows, reporting the press", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<WizMultiCartButton onOpenChange={onOpenChange} />);
    const sw = screen.getByRole("button", { name: "Switch cart" });
    expect(sw).not.toHaveAttribute("aria-haspopup");
    expect(sw).not.toHaveAttribute("aria-expanded");
    await user.click(sw);
    expect(onOpenChange).toHaveBeenCalledWith(true, "trigger");
    expect(sw).not.toHaveAttribute("aria-expanded");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("caps the badge at 9+ and hides it without a count", () => {
    const { container, rerender } = render(<WizMultiCartButton count={12} />);
    expect(container.querySelector(".badge")).toHaveTextContent("9+");
    expect(
      screen.getByRole("button", { name: "Open cart, 12 carts open" }),
    ).toBeInTheDocument();
    rerender(<WizMultiCartButton />);
    expect(container.querySelector(".badge")).toBeNull();
    expect(screen.getByRole("button", { name: "Open cart" })).toBeInTheDocument();
  });

  it("opens the switcher; picking a cart closes it and focus returns to the chevron", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(
      <WizMultiCartButton count={2}>
        {(close) => [
          <WizMenuItem key="h" onClick={() => (onPick("hollis"), close())}>
            Hollis Home
          </WizMenuItem>,
          <WizMenuItem key="b" onClick={close}>
            Birch &amp; Co
          </WizMenuItem>,
        ]}
      </WizMultiCartButton>,
    );
    const sw = screen.getByRole("button", { name: "Switch cart" });
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Switch cart" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Hollis Home" }));
    expect(onPick).toHaveBeenCalledWith("hollis");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(sw).toHaveFocus();
  });

  it("closes on Escape and returns focus to the chevron", async () => {
    const user = userEvent.setup();
    render(
      <WizMultiCartButton>
        <WizMenuItem>Hollis Home</WizMenuItem>
      </WizMultiCartButton>,
    );
    const sw = screen.getByRole("button", { name: "Switch cart" });
    await user.click(sw);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(sw).toHaveFocus();
  });
});
