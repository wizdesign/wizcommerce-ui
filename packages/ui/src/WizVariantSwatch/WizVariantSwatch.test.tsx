import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizVariantSwatch } from "./WizVariantSwatch";

describe("WizVariantSwatch", () => {
  it("is a radio named by the option, even with the label hidden", () => {
    render(
      <WizVariantSwatch content="color" swatch="red" label="Ruby" showLabel={false} selected />,
    );
    expect(screen.getByRole("radio", { name: "Ruby" })).toHaveAttribute("aria-checked", "true");
  });
  it("is sold out: aria-disabled, focusable, can't be chosen", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <WizVariantSwatch
        content="color"
        swatch="brown"
        label="Bronze"
        unavailable
        onClick={onClick}
      />,
    );
    const radio = screen.getByRole("radio", { name: "Bronze, sold out" });
    expect(radio).toHaveAttribute("aria-disabled", "true");
    await user.click(radio);
    expect(onClick).not.toHaveBeenCalled();
  });
});
