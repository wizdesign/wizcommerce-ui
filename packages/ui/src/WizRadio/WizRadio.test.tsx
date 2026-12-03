import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizRadio } from "./WizRadio";

describe("WizRadio", () => {
  it("is a native radio group: arrow keys move the choice", async () => {
    const user = userEvent.setup();
    render(
      <fieldset>
        <legend>Delivery</legend>
        <WizRadio name="d" value="a" label="Standard" defaultChecked />
        <WizRadio name="d" value="b" label="Express" />
      </fieldset>,
    );
    await user.tab();
    expect(screen.getByRole("radio", { name: "Standard" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Express" })).toBeChecked();
  });
});
