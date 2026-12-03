import { render, screen } from "@testing-library/react";
import { WizCalendarDay } from "./WizCalendarDay";

describe("WizCalendarDay", () => {
  it("is a gridcell named by the full date; ranges select every day", () => {
    render(
      <div role="grid">
        <div role="row">
          <WizCalendarDay date="17" aria-label="Tuesday, 17 Nov, 2026" range="middle" today />
        </div>
      </div>,
    );
    const cell = screen.getByRole("gridcell", { name: "Tuesday, 17 Nov, 2026" });
    expect(cell).toHaveAttribute("aria-selected", "true");
    expect(cell).toHaveAttribute("aria-current", "date");
  });
});
