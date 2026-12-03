import { render, screen } from "@testing-library/react";
import { WizWeekDay } from "./WizWeekDay";

describe("WizWeekDay", () => {
  it("is an option named by the full date; today is aria-current", () => {
    render(
      <div role="listbox" aria-label="Delivery day">
        <WizWeekDay
          weekday="WED"
          date="26"
          aria-label="Wednesday, 26 November"
          selected
          today
        />
      </div>,
    );
    const day = screen.getByRole("option", { name: "Wednesday, 26 November" });
    expect(day).toHaveAttribute("aria-selected", "true");
    expect(day).toHaveAttribute("aria-current", "date");
  });
});
